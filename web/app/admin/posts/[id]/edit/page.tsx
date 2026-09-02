import AdminShell from '../../../AdminShell';
import PostEditorForm from '@/components/PostEditorForm';

export default function EditPostPage({ params }: { params: { id: string } }) {
  return (
    <AdminShell>
      <PostEditorForm postId={params.id} />
    </AdminShell>
  );
}
