export const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  canGoBack: jest.fn(() => true),
  setParams: jest.fn(),
  dismiss: jest.fn(),
};

export const mockNavigation = {
  dispatch: jest.fn(),
  navigate: jest.fn(),
  goBack: jest.fn(),
};

export const mockSearchParams: Record<string, string | undefined> = {};

export function resetRouterMock() {
  mockRouter.push.mockClear();
  mockRouter.replace.mockClear();
  mockRouter.back.mockClear();
  mockRouter.canGoBack.mockClear();
  mockRouter.setParams.mockClear();
  mockRouter.dismiss.mockClear();
  mockNavigation.dispatch.mockClear();
  mockNavigation.navigate.mockClear();
  mockNavigation.goBack.mockClear();
  for (const key of Object.keys(mockSearchParams)) {
    delete mockSearchParams[key];
  }
}
