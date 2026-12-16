import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/characters/$id')({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/characters/$id"!</div>;
}
