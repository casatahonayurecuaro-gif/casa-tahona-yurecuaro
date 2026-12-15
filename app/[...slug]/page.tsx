import ModuleContent from '@/src/application/ModuleContent';

export default async function Page({ params }: PageProps<'/[...slug]'>) {
  const { slug } = await params;
  return <ModuleContent path={`/${slug.join('/')}`} />;
}
