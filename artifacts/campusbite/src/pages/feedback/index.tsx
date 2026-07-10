import { useState } from "react";
import { useGetFeedback, useCreateFeedback, useGetMenuItems } from "@workspace/api-client-react";
import { Button, Card, Badge } from "@/components/ui/shared";
import { Star, MessageSquare } from "lucide-react";
import { format } from "date-fns";

export default function Feedback() {
  const { data: feedbackList, refetch } = useGetFeedback();
  const { data: menuItems } = useGetMenuItems();
  const createFeedback = useCreateFeedback();

  const [menuItemId, setMenuItemId] = useState<number>(0);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuItemId) return alert("Select an item");
    try {
      await createFeedback.mutateAsync({ data: { menuItemId, rating, comment } });
      setComment("");
      setRating(5);
      setMenuItemId(0);
      refetch();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex-1 bg-gray-50/50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
        
        <div className="md:col-span-1">
          <Card className="p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><MessageSquare className="w-5 h-5"/> Leave Feedback</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Food Item</label>
                <select 
                  className="w-full h-10 px-3 rounded-lg border-2 border-input text-sm focus:outline-none focus:border-primary"
                  value={menuItemId}
                  onChange={e => setMenuItemId(Number(e.target.value))}
                  required
                >
                  <option value="0">Select item...</option>
                  {menuItems?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">Rating</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(star => (
                    <button key={star} type="button" onClick={() => setRating(star)} className="p-1">
                      <Star className={`w-8 h-8 ${star <= rating ? 'fill-accent text-accent' : 'text-muted'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Comment</label>
                <textarea 
                  className="w-full p-3 rounded-lg border-2 border-input text-sm focus:outline-none focus:border-primary min-h-[100px] resize-none"
                  placeholder="How was the taste?"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full" isLoading={createFeedback.isPending}>Submit Review</Button>
            </form>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-4">
          <h2 className="text-2xl font-display font-bold mb-6">Recent Reviews</h2>
          {feedbackList?.length === 0 ? (
            <p className="text-muted-foreground">No reviews yet.</p>
          ) : (
            feedbackList?.map(f => (
              <Card key={f.id} className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-foreground">{f.userName}</span>
                      <span className="text-xs text-muted-foreground">• {format(new Date(f.createdAt), "MMM d")}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">{f.menuItemName}</Badge>
                  </div>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(star => (
                      <Star key={star} className={`w-4 h-4 ${star <= f.rating ? 'fill-accent text-accent' : 'text-muted'}`} />
                    ))}
                  </div>
                </div>
                {f.comment && <p className="text-muted-foreground text-sm mt-3 bg-secondary/30 p-3 rounded-lg border border-border/50">{f.comment}</p>}
              </Card>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
