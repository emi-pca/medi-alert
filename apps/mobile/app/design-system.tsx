import { DesignSystemCatalog } from '@/design-system/catalog/DesignSystemCatalog';

export default function DesignSystemRoute() {
  if (!__DEV__) return null;
  return <DesignSystemCatalog />;
}
