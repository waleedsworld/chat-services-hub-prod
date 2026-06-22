import { useState, useEffect } from "react";
import { Loader2, InboxIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import { SideDrawer } from "@/components/SideDrawer";
import { apiService, CampaignDetails } from "@/services/apiService";

interface Campaign {
  campaign_id: string;
  name: string;
  total_numbers: number;
  messages_pending: number;
  messages_sent: number;
  messages_failed: number;
  status: string;
  created_at: string;
  created_by: string;
  start_time: string;
  end_time: string;
  timezone: string;
  image_url: string;
  message: string;
}

const USERNAME = "Farhana";

export default function ReviewNumbers() {
  const [campaigns, setCampaigns] = useState<CampaignDetails[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState("");
  const [nextNumber, setNextNumber] = useState<any>(null);
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        console.log("Fetching campaigns for user:", USERNAME);
        const data = await apiService.listAllCampaigns(USERNAME);
        setCampaigns(data.campaigns);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to fetch campaigns",
          variant: "destructive",
        });
      }
    };
    fetchCampaigns();
  }, [toast]);

  const fetchNextNumber = async () => {
    if (!selectedCampaign) return;
    setIsLoading(true);
    try {
      const data = await apiService.getNextNumberForReview(selectedCampaign);
      setNextNumber(data.data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch next number",
        variant: "destructive",
      });
      setNextNumber(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNextNumber();
  }, [selectedCampaign, toast]);

  const handleApprove = async () => {
    if (!nextNumber) return;
    setIsLoading(true);
    try {
      await apiService.updateReview({
        campaign_id: selectedCampaign,
        number: nextNumber.phone,
        approved: true,
        notes: notes,
      });
      toast({
        title: "Success",
        description: "Number approved",
      });
      setNotes("");
      fetchNextNumber();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to approve number",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async () => {
    if (!nextNumber) return;
    setIsLoading(true);
    try {
      await apiService.updateReview({
        campaign_id: selectedCampaign,
        number: nextNumber.phone,
        approved: false,
        notes: notes,
      });
      toast({
        title: "Success",
        description: "Number rejected",
      });
      setNotes("");
      fetchNextNumber();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to reject number",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <SideDrawer />
      <div className="container mx-auto py-6 px-4">
        <h1 className="text-3xl font-bold mb-6">Review Numbers</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Campaign</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {campaigns.map((campaign) => (
                  <Button
                    key={campaign.campaign_id}
                    variant={selectedCampaign === campaign.campaign_id ? "secondary" : "outline"}
                    className="w-full justify-start"
                    onClick={() => setSelectedCampaign(campaign.campaign_id)}
                  >
                    {campaign.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Number for Review</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div
                  className="flex flex-col items-center justify-center gap-3 py-10 text-muted-foreground"
                  role="status"
                  aria-live="polite"
                >
                  <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
                  <p className="text-sm">Loading next number…</p>
                </div>
              ) : nextNumber ? (
                <>
                  <div>
                    <Label>Phone</Label>
                    <p className="font-bold">{nextNumber.phone}</p>
                  </div>
                  <div>
                    <Label>Message</Label>
                    <p>{nextNumber.message}</p>
                  </div>
                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Add notes here"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-between">
                    <Button onClick={handleReject} variant="destructive" disabled={isLoading}>
                      Reject
                    </Button>
                    <Button onClick={handleApprove} disabled={isLoading}>
                      Approve
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 py-10 text-center text-muted-foreground">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <InboxIcon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm">No numbers to review for this campaign.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
