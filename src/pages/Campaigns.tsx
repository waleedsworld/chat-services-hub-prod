
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Check, Clock, X, MessageSquare, Users, Search, Download, Activity } from "lucide-react";
import Navbar from "@/components/Navbar";
import { SideDrawer } from "@/components/SideDrawer";
import { apiService, CampaignDetails } from "@/services/apiService";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { exportToCsv } from "@/lib/exportCsv";

const USERNAME = "Farhana";

interface CampaignNumber {
  name: string;
  phone: string;
  status: 'sent' | 'pending' | 'failed';
}

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<CampaignDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNumbers, setIsLoadingNumbers] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);
  const [campaignNumbers, setCampaignNumbers] = useState<CampaignNumber[]>([]);
  const [showNumbersDialog, setShowNumbersDialog] = useState(false);
  const [selectedCampaignName, setSelectedCampaignName] = useState<string>("");
  // Free-text filter applied client-side across campaign name + status.
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const fetchCampaigns = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.listAllCampaigns(USERNAME);
      console.log("Processed campaigns response:", response);
      if (Array.isArray(response.campaigns)) {
        setCampaigns(response.campaigns);
      } else {
        throw new Error("Invalid campaigns data");
      }
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      toast({
        title: "Error",
        description: `Failed to load campaigns: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
      setCampaigns([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
    const interval = setInterval(fetchCampaigns, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCampaignClick = async (campaignId: string) => {
    try {
      setSelectedCampaign(campaignId);
      setShowNumbersDialog(true);
      setIsLoadingNumbers(true);
      
      const response = await apiService.getCampaignNumbers(campaignId);
      console.log("Numbers Response:", response);
      if (response.status === "success") {
        setCampaignNumbers(response.numbers.map(number => ({
          ...number,
          phone: String(number.phone)
        })));
        setSelectedCampaignName(response.campaign_name);
      } else {
        setCampaignNumbers([]);
        toast({
          title: "Error",
          description: "Failed to load campaign numbers",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error loading campaign numbers:", error);
      toast({
        title: "Error",
        description: "Failed to load campaign numbers",
        variant: "destructive",
      });
      setCampaignNumbers([]);
    } finally {
      setIsLoadingNumbers(false);
    }
  };

  const isCampaignCompleted = (campaign: CampaignDetails) => {
    return (
      campaign.status === "completed" ||
      (campaign.messages_pending <= 0 &&
        campaign.messages_sent + campaign.messages_failed >= campaign.total_numbers)
    );
  };

  // Download the currently loaded campaign numbers as a CSV so operators can
  // reconcile delivery outside the dashboard (e.g. in a spreadsheet or CRM).
  const handleExportNumbers = () => {
    if (!campaignNumbers.length) return;
    const safeName = (selectedCampaignName || "campaign")
      .replace(/[^a-z0-9]+/gi, "-")
      .toLowerCase();
    exportToCsv(
      campaignNumbers.map(({ name, phone, status }) => ({ name, phone, status })),
      `${safeName}-numbers`,
    );
    toast({
      title: "Export ready",
      description: `Exported ${campaignNumbers.length} number(s) to CSV.`,
    });
  };

  // Case-insensitive filter across the campaign name and its derived status
  // label, so a search for "progress" or "completed" narrows the tables too.
  const filteredCampaigns = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return campaigns;
    return campaigns.filter((c) => {
      const statusLabel = isCampaignCompleted(c)
        ? "completed"
        : c.messages_pending > 0
          ? "in progress"
          : "scheduled";
      return (
        c.name.toLowerCase().includes(term) || statusLabel.includes(term)
      );
    });
  }, [campaigns, searchTerm]);

  // Aggregate headline metrics across every loaded campaign (unaffected by the
  // search filter so the overview always reflects the full account).
  const overview = useMemo(() => {
    return campaigns.reduce(
      (acc, c) => {
        acc.total += 1;
        if (isCampaignCompleted(c)) acc.completed += 1;
        else acc.active += 1;
        acc.sent += c.messages_sent;
        acc.failed += c.messages_failed;
        return acc;
      },
      { total: 0, active: 0, completed: 0, sent: 0, failed: 0 },
    );
  }, [campaigns]);

  const activeCampaigns = filteredCampaigns.filter(c => !isCampaignCompleted(c));
  const completedCampaigns = filteredCampaigns.filter(c => isCampaignCompleted(c));

  const CampaignTable = ({ campaigns, title }: { campaigns: CampaignDetails[], title: string }) => (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Campaign Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>People Reached</TableHead>
              <TableHead>Pending</TableHead>
              <TableHead>Messages Sent</TableHead>
              <TableHead>Messages Failed</TableHead>
              <TableHead>Total Numbers</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaigns.map((campaign) => (
              <TableRow 
                key={campaign.campaign_id}
                className="cursor-pointer hover:bg-muted"
                onClick={() => handleCampaignClick(campaign.campaign_id)}
              >
                <TableCell className="font-medium">{campaign.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {isCampaignCompleted(campaign) ? (
                      <>
                        <Check className="h-4 w-4 text-green-500" />
                        <span>Completed</span>
                      </>
                    ) : campaign.messages_pending > 0 ? (
                      <>
                        <Clock className="h-4 w-4 text-yellow-500" />
                        <span>In Progress</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-4 w-4 text-blue-500" />
                        <span>Scheduled</span>
                      </>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    {campaign.messages_sent}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-500" />
                    {campaign.messages_pending}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-green-500" />
                    {campaign.messages_sent}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-red-500" />
                    {campaign.messages_failed || 0}
                  </div>
                </TableCell>
                <TableCell>{campaign.total_numbers}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <SideDrawer />
      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex justify-center items-center h-32">
            <Clock className="animate-spin h-8 w-8 text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Headline metrics across the whole account. */}
            {campaigns.length > 0 && (
              <div className="grid grid-cols-2 gap-4 mb-8 md:grid-cols-4">
                {[
                  { label: "Campaigns", value: overview.total, icon: MessageSquare, color: "text-primary" },
                  { label: "Active", value: overview.active, icon: Activity, color: "text-yellow-500" },
                  { label: "Messages Sent", value: overview.sent, icon: Check, color: "text-green-500" },
                  { label: "Messages Failed", value: overview.failed, icon: X, color: "text-red-500" },
                ].map((stat) => (
                  <Card key={stat.label}>
                    <CardContent className="flex items-center gap-3 p-4">
                      <stat.icon className={`h-6 w-6 shrink-0 ${stat.color}`} />
                      <div>
                        <div className="text-2xl font-semibold leading-none">{stat.value}</div>
                        <div className="text-sm text-muted-foreground">{stat.label}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Client-side search across campaign name + status label. */}
            {campaigns.length > 0 && (
              <div className="relative mb-6 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Search campaigns by name or status…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            )}

            {activeCampaigns.length > 0 && (
              <CampaignTable campaigns={activeCampaigns} title="Active Campaigns" />
            )}
            {completedCampaigns.length > 0 && (
              <CampaignTable campaigns={completedCampaigns} title="Completed Campaigns" />
            )}
            {campaigns.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No campaigns found
              </div>
            )}
            {campaigns.length > 0 && filteredCampaigns.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No campaigns match “{searchTerm}”
              </div>
            )}
          </>
        )}

        <Dialog open={showNumbersDialog} onOpenChange={setShowNumbersDialog}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <div className="flex items-center justify-between gap-4 pr-6">
                <DialogTitle>{selectedCampaignName || 'Campaign Numbers'}</DialogTitle>
                {/* Export is only meaningful once numbers have loaded. */}
                {campaignNumbers.length > 0 && (
                  <Button variant="outline" size="sm" onClick={handleExportNumbers}>
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                  </Button>
                )}
              </div>
            </DialogHeader>
            {isLoadingNumbers ? (
              <div className="flex justify-center items-center h-32">
                <Clock className="animate-spin h-8 w-8 text-muted-foreground" />
              </div>
            ) : campaignNumbers && campaignNumbers.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Number</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaignNumbers.map((number, index) => (
                    <TableRow key={index}>
                      <TableCell>{number.name}</TableCell>
                      <TableCell>{number.phone}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {number.status === 'sent' ? (
                            <>
                              <Check className="h-4 w-4 text-green-500" />
                              <span>Sent</span>
                            </>
                          ) : number.status === 'pending' ? (
                            <>
                              <Clock className="h-4 w-4 text-yellow-500" />
                              <span>Pending</span>
                            </>
                          ) : (
                            <>
                              <X className="h-4 w-4 text-red-500" />
                              <span>Failed</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No numbers found for this campaign
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
