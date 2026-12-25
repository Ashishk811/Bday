import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from 'react-error-boundary';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { Provider } from 'react-redux';
import { useReducedMotionPreference } from './app/hooks';
import type { AppStore } from './app/store';
import { useMotionPreference } from './hooks/useMotionPreference';
import { BirthdayPage } from './pages/BirthdayPage';
import { useGetConfigQuery } from './services/api';

function Shell() {
  useMotionPreference();
  const reduced = useReducedMotionPreference();
  const { data } = useGetConfigQuery();
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      {data && (
        <Helmet>
          <title>{data.title}</title>
        </Helmet>
      )}
      <BirthdayPage />
    </MotionConfig>
  );
}

const Failure = () => (
  <main className="section" role="alert">
    <h1 className="section__title">Happy Birthday, Rajalaxmi!</h1>
    <p className="section__lead">Part of this page stopped working. Refresh to open the surprise again.</p>
  </main>
);

export const App = ({ store }: { store: AppStore }) => (
  <Provider store={store}>
    <HelmetProvider>
      <ErrorBoundary FallbackComponent={Failure}>
        <Shell />
      </ErrorBoundary>
    </HelmetProvider>
  </Provider>
);
