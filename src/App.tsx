import { CartDrawer } from './components/layout/CartDrawer'
import { ConfiguratorPanel } from './components/layout/ConfiguratorPanel'
import { FeatureStrip } from './components/layout/FeatureStrip'
import { Header } from './components/layout/Header'
import { OptionCards } from './components/layout/OptionCards'
import { SiteDialogs } from './components/layout/SiteDialogs'
import { ThumbnailGallery } from './components/layout/ThumbnailGallery'
import { PergolaViewer } from './components/configurator/PergolaViewer'
import { QuoteRequestForm } from './components/configurator/QuoteRequestForm'

export default function App() {
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <Header />
      <main className="mx-auto max-w-[1440px] px-4 py-4 lg:px-6">
        <div id="konfigurator" className="grid scroll-mt-24 items-start gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(300px,3fr)]">
          <div className="min-w-0">
            <PergolaViewer />
            <ThumbnailGallery />
            <FeatureStrip />
          </div>
          <ConfiguratorPanel />
        </div>
        <OptionCards />
      </main>
      <CartDrawer />
      <SiteDialogs />
      <QuoteRequestForm />
    </div>
  )
}
