import { getCollection } from 'astro:content';
import type { Banner } from '@/types';

export async function getActiveBanners(): Promise<Banner[]> {
  const allBanners = (await getCollection('banner')) as Banner[];

  return allBanners
    .filter((banner): banner is Banner => banner.data.active)
    .sort((a, b) => a.data.order - b.data.order);
}
