export default function EditPostPage({ params }: { params: { id: string } }) {
  return (
    <div>
      <h1>Edit Post</h1>
      <p>Post editing form for ID: {params.id} will go here</p>
      {/* TODO: Fetch post data from /api/posts/{id} and add form that submits to /api/posts/{id} (PUT/PATCH method) */}
    </div>
  );
}
