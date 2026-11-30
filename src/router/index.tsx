import { createBrowserRouter } from 'react-router'

import { RequireAuth } from '@/components/auth/RequireAuth'
import { AppLayout } from '@/components/layout/AppLayout'
import { NotFound, RouteError } from '@/components/layout/RouteError'
import { ROUTES } from '@/constants'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { SetDetailPage } from '@/pages/SetDetailPage'
import { SetSettingsPage } from '@/pages/SetSettingsPage'
import { SetsPage } from '@/pages/SetsPage'
import { StudyPage } from '@/pages/StudyPage'

export const router = createBrowserRouter([
  {
    Component: AppLayout,
    ErrorBoundary: RouteError,
    children: [
      { path: ROUTES.login, Component: LoginPage },
      {
        Component: RequireAuth,
        children: [
          { path: ROUTES.home, Component: HomePage },
          { path: ROUTES.sets, Component: SetsPage },
          { path: `${ROUTES.sets}/:setId`, Component: SetDetailPage },
          { path: `${ROUTES.sets}/:setId/settings`, Component: SetSettingsPage },
          { path: `${ROUTES.sets}/:setId/study`, Component: StudyPage },
        ],
      },
      { path: '*', Component: NotFound },
    ],
  },
])
