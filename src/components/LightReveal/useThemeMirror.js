import { useLayoutEffect } from 'react';

// A visual mirror of the live tree: no second React state, effects, or WebGL scene.
export function useThemeMirror(sourceRef, mirrorRef, enabled) {
  useLayoutEffect(() => {
    if (!enabled) return;
    const source = sourceRef.current;
    const host = mirrorRef.current;
    const copies = new Map();
    const canvases = new Map();
    const visibleCanvases = new Set();
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleCanvases.add(entry.target);
        else visibleCanvases.delete(entry.target);
      }
    });
    const copyAttribute = (node, copy, name) => {
      const value = node.getAttribute(name);
      if (value === null) copy.removeAttribute(name);
      else if (name === 'id') copy.setAttribute(name, `reveal-${value}`);
      else if (['aria-labelledby', 'aria-describedby', 'for'].includes(name)) copy.setAttribute(name, value.split(' ').map(id => `reveal-${id}`).join(' '));
      else copy.setAttribute(name, value.replace(/url\(#([^)]*)\)/g, 'url(#reveal-$1)'));
    };
    const clone = node => {
      const copy = node.cloneNode(false);
      copies.set(node, copy);
      if (node instanceof HTMLCanvasElement) {
        canvases.set(node, copy);
        visibility.observe(node);
      }
      if (node.nodeType === 1) for (const { name } of node.attributes) copyAttribute(node, copy, name);
      for (const child of node.childNodes) copy.appendChild(clone(child));
      return copy;
    };
    for (const child of source.childNodes) host.appendChild(clone(child));
    const forget = node => {
      copies.delete(node);
      if (canvases.has(node)) { visibility.unobserve(node); canvases.delete(node); visibleCanvases.delete(node); }
      for (const child of node.childNodes) forget(child);
    };
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.target === source && record.type !== 'childList') continue;
        const copy = copies.get(record.target) || (record.target === source ? host : null);
        if (!copy) continue;
        if (record.type === 'attributes') copyAttribute(record.target, copy, record.attributeName);
        else if (record.type === 'characterData') copy.data = record.target.data;
        else {
          for (const node of record.removedNodes) { copies.get(node)?.remove(); forget(node); }
          for (const node of record.addedNodes) copy.insertBefore(clone(node), copies.get(node.nextSibling) || null);
        }
      }
    });
    observer.observe(source, { subtree: true, childList: true, attributes: true, characterData: true });
    // Form state and nested scrolling are event driven, not layout reads on every node.
    const syncInput = event => {
      const node=event.target, copy=copies.get(node);
      if(!copy)return;
      if('value' in node)copy.value=node.value;
      if('checked' in node)copy.checked=node.checked;
      if('selectedIndex' in node)copy.selectedIndex=node.selectedIndex;
    };
    const syncScroll = event => {
      const node=event.target,copy=copies.get(node);
      if(copy){copy.scrollTop=node.scrollTop;copy.scrollLeft=node.scrollLeft;}
    };
    source.addEventListener('input',syncInput,true);
    source.addEventListener('change',syncInput,true);
    source.addEventListener('scroll',syncScroll,true);
    const sync = () => {
      if (source.revealActive && !document.hidden) {
        for (const node of visibleCanvases) {
          const copy=canvases.get(node);
          if(!copy || !node.width || !node.height)continue;
          if(copy.width!==node.width)copy.width=node.width;
          if(copy.height!==node.height)copy.height=node.height;
          const context=copy.getContext('2d');
          context.clearRect(0,0,copy.width,copy.height);
          if(node.renderThemeCopy)node.renderThemeCopy(context);
          else context.drawImage(node,0,0);
        }
        // Query active animations once, instead of forcing style/layout for every element.
        for (const animation of source.getAnimations({subtree:true})) {
          const copy=copies.get(animation.effect?.target);
          const mirrored=copy?.getAnimations().find(candidate => candidate.animationName===animation.animationName && candidate.transitionProperty===animation.transitionProperty);
          if(mirrored){mirrored.pause();mirrored.currentTime=animation.currentTime;}
        }
      }
    };
    source.syncRevealFrame=sync;
    return () => {
      observer.disconnect();visibility.disconnect();delete source.syncRevealFrame;
      source.removeEventListener('input',syncInput,true);
      source.removeEventListener('change',syncInput,true);
      source.removeEventListener('scroll',syncScroll,true);
      host.replaceChildren();copies.clear();canvases.clear();
    };
  }, [sourceRef, mirrorRef, enabled]);
}
