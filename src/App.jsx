import Hero from './components/Hero/Hero';
import Services from './components/Services/Services';
import SiteBackground from './components/SiteBackground/SiteBackground';
import SiteCursor from './components/SiteCursor/SiteCursor';

export default function App() {
    return <div className="site-shell"><SiteBackground /><SiteCursor /><Hero /><Services /></div>;
}
