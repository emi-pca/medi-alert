import { AppService } from './app.service';

describe('AppService', () => {
  it('returns the API health message', () => {
    expect(new AppService().getHello()).toBe('Hello World!');
  });
});
