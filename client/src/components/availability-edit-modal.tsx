import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Check, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import type { TeamMember, DayAvailability, UpdateAvailability } from "@shared/schema";
import type { Day } from "@/lib/types";

interface AvailabilityEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  member: TeamMember;
  day: Day;
  availability: DayAvailability;
}

export function AvailabilityEditModal({
  isOpen,
  onClose,
  onSuccess,
  member,
  day,
  availability
}: AvailabilityEditModalProps) {
  const [status, setStatus] = useState(availability.status);
  const [startTime, setStartTime] = useState(availability.startTime || "09:00");
  const [endTime, setEndTime] = useState(availability.endTime || "17:00");
  const [notes, setNotes] = useState(availability.notes || "");

  const queryClient = useQueryClient();

  const updateAvailabilityMutation = useMutation({
    mutationFn: async (data: UpdateAvailability) => {
      const response = await apiRequest("POST", "/api/availability", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team-members"] });
      onSuccess("Availability updated successfully");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedAvailability: DayAvailability = {
      status,
      notes,
    };

    if (status !== "unavailable") {
      updatedAvailability.startTime = startTime;
      updatedAvailability.endTime = endTime;
    }

    updateAvailabilityMutation.mutate({
      memberId: member.id,
      day,
      availability: updatedAvailability,
    });
  };

  const dayLabel = day.charAt(0).toUpperCase() + day.slice(1);
  const getDefaultAvatar = (name: string) => {
    const colors = ["bg-red-400", "bg-blue-400", "bg-green-400", "bg-yellow-400", "bg-purple-400", "bg-pink-400"];
    const colorIndex = name.charCodeAt(0) % colors.length;
    return colors[colorIndex];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Edit Availability</span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center space-x-4 mb-4">
            <div className={`w-12 h-12 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white font-bold ${
              member.avatar ? "" : getDefaultAvatar(member.name)
            }`}>
              {member.avatar ? (
                <img 
                  src={member.avatar} 
                  alt={member.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                member.name.split(' ').map(n => n[0]).join('').toUpperCase()
              )}
            </div>
            <div>
              <div className="font-bold text-gray-800">{member.name}</div>
              <div className="text-sm text-gray-600">{dayLabel}</div>
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2">Status</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                type="button"
                variant={status === "available" ? "default" : "outline"}
                className={`py-3 px-4 ${status === "available" ? "bg-green-500 hover:bg-green-600" : "hover:bg-green-50"}`}
                onClick={() => setStatus("available")}
              >
                <Check className="h-4 w-4 mb-1" />
                <div className="text-xs">Available</div>
              </Button>
              <Button
                type="button"
                variant={status === "partial" ? "default" : "outline"}
                className={`py-3 px-4 ${status === "partial" ? "bg-yellow-500 hover:bg-yellow-600" : "hover:bg-yellow-50"}`}
                onClick={() => setStatus("partial")}
              >
                <Clock className="h-4 w-4 mb-1" />
                <div className="text-xs">Partial</div>
              </Button>
              <Button
                type="button"
                variant={status === "unavailable" ? "default" : "outline"}
                className={`py-3 px-4 ${status === "unavailable" ? "bg-red-500 hover:bg-red-600" : "hover:bg-red-50"}`}
                onClick={() => setStatus("unavailable")}
              >
                <XCircle className="h-4 w-4 mb-1" />
                <div className="text-xs">Unavailable</div>
              </Button>
            </div>
          </div>

          {status !== "unavailable" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startTime" className="text-sm font-medium text-gray-700 mb-2">Start Time</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="endTime" className="text-sm font-medium text-gray-700 mb-2">End Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="notes" className="text-sm font-medium text-gray-700 mb-2">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this availability..."
              className="resize-none"
              rows={3}
            />
          </div>

          <div className="flex space-x-3 mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateAvailabilityMutation.isPending}
              className="flex-1 bg-red-500 hover:bg-red-600"
            >
              {updateAvailabilityMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
