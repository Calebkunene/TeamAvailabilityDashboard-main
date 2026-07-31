import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit, Calendar, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { apiRequest } from "@/lib/queryClient";
import type { TeamMember, WeeklyAvailability } from "@shared/schema";

interface TeamMemberCardProps {
  member: TeamMember;
  onSuccess: (message: string) => void;
}

export function TeamMemberCard({ member, onSuccess }: TeamMemberCardProps) {
  const queryClient = useQueryClient();

  const deleteMemberMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/team-members/${id}`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team-members"] });
      onSuccess("Team member deleted successfully");
    },
  });

  const calculateWeeklyHours = (availability: WeeklyAvailability) => {
    let totalHours = 0;
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
    
    days.forEach(day => {
      const dayAvailability = availability[day];
      if (dayAvailability?.status === 'available' || dayAvailability?.status === 'partial') {
        if (dayAvailability.startTime && dayAvailability.endTime) {
          const start = new Date(`1970-01-01T${dayAvailability.startTime}:00`);
          const end = new Date(`1970-01-01T${dayAvailability.endTime}:00`);
          const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
          totalHours += hours;
        }
      }
    });
    
    return totalHours;
  };

  const getAvailabilityStatus = (availability: WeeklyAvailability) => {
    const today = new Date().getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const todayName = dayNames[today] as keyof WeeklyAvailability;
    
    const todayAvailability = availability[todayName];
    if (!todayAvailability) return { status: 'unavailable', color: 'bg-red-400' };
    
    switch (todayAvailability.status) {
      case 'available':
        return { status: 'Available Today', color: 'bg-green-400' };
      case 'partial':
        return { status: 'Partial Schedule', color: 'bg-yellow-400' };
      case 'unavailable':
      default:
        return { status: 'Unavailable', color: 'bg-red-400' };
    }
  };

  const getDefaultAvatar = (name: string) => {
    const colors = ["bg-red-400", "bg-blue-400", "bg-green-400", "bg-yellow-400", "bg-purple-400", "bg-pink-400"];
    const colorIndex = name.charCodeAt(0) % colors.length;
    return colors[colorIndex];
  };

  const availability = member.availability as WeeklyAvailability;
  const weeklyHours = calculateWeeklyHours(availability);
  const availabilityStatus = getAvailabilityStatus(availability);

  return (
    <Card className="team-member-card bg-gradient-to-br from-blue-50 to-green-50 border border-gray-200/50">
      <CardContent className="p-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className={`w-16 h-16 rounded-full border-3 border-white shadow-md flex items-center justify-center text-white font-bold ${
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
            <h4 className="font-bold text-gray-800">{member.name}</h4>
            <p className="text-sm text-gray-600">{member.role}</p>
            <div className="flex items-center mt-1">
              <div className={`w-2 h-2 rounded-full mr-2 ${availabilityStatus.color}`}></div>
              <span className="text-xs text-gray-500">{availabilityStatus.status}</span>
            </div>
          </div>
        </div>
        
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">This Week:</span>
            <span className="font-medium">{weeklyHours} hours</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Email:</span>
            <span className="font-medium text-xs">{member.email}</span>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            className="flex-1 bg-green-100 hover:bg-green-200 text-gray-700 border-green-300"
          >
            <Edit className="h-3 w-3 mr-1" />
            Edit
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="flex-1 bg-blue-100 hover:bg-blue-200 text-gray-700 border-blue-300"
          >
            <Calendar className="h-3 w-3 mr-1" />
            Schedule
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button 
                variant="outline" 
                size="sm"
                className="bg-red-100 hover:bg-red-200 text-gray-700 border-red-300"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Team Member</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete {member.name}? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => deleteMemberMutation.mutate(member.id)}
                  className="bg-red-500 hover:bg-red-600"
                >
                  {deleteMemberMutation.isPending ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}
