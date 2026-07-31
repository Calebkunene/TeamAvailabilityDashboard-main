import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Upload, Users, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WeeklyGrid } from "@/components/weekly-grid";
import { DynamicHeader } from "@/components/dynamic-header";
import { AddMemberModal } from "@/components/add-member-modal";
import { CsvUploadModal } from "@/components/csv-upload-modal";
import { TeamMemberCard } from "@/components/team-member-card";
import { useToast } from "@/hooks/use-toast";
import type { TeamMember } from "@shared/schema";
import type { Day } from "@/lib/types";

export default function Dashboard() {
  const [selectedDay, setSelectedDay] = useState<Day>("monday");
  const [showAddMember, setShowAddMember] = useState(false);
  const [showCsvUpload, setShowCsvUpload] = useState(false);
  const { toast } = useToast();

  const { data: teamMembers = [], isLoading } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  const handleDaySelect = (day: Day) => {
    setSelectedDay(day);
  };

  const handleSuccess = (message: string) => {
    toast({
      title: "Success!",
      description: message,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-red-400 to-orange-400 p-2 rounded-xl animate-pulse-slow">
                <Users className="text-white h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Team Availability</h1>
                <p className="text-sm text-gray-600">Manage your team's schedule</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => setShowCsvUpload(true)}
                className="floating-action bg-green-100 hover:bg-green-200 text-gray-700 border-green-300"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload CSV
              </Button>
              <Button
                onClick={() => setShowAddMember(true)}
                className="floating-action bg-red-400 hover:bg-red-500 text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Member
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Dynamic Header */}
      <DynamicHeader 
        teamMembers={teamMembers}
        selectedDay={selectedDay}
      />

      {/* Weekly Dashboard */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <WeeklyGrid 
          teamMembers={teamMembers}
          selectedDay={selectedDay}
          onDaySelect={handleDaySelect}
          onSuccess={handleSuccess}
        />
      </div>

      {/* Team Management Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-gray-200/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">Team Management</h3>
            <Button
              onClick={() => setShowAddMember(true)}
              className="bg-red-400 hover:bg-red-500 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Member
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teamMembers.map((member) => (
              <TeamMemberCard 
                key={member.id} 
                member={member}
                onSuccess={handleSuccess}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8 z-40">
        <Button
          size="icon"
          className="floating-action bg-gradient-to-r from-red-400 to-orange-400 text-white p-4 rounded-full shadow-lg animate-bounce-slow h-14 w-14"
        >
          <HelpCircle className="h-6 w-6" />
        </Button>
      </div>

      {/* Modals */}
      <AddMemberModal 
        isOpen={showAddMember}
        onClose={() => setShowAddMember(false)}
        onSuccess={handleSuccess}
      />
      <CsvUploadModal 
        isOpen={showCsvUpload}
        onClose={() => setShowCsvUpload(false)}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
