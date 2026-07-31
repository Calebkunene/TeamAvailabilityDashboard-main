import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AvailabilityEditModal } from "@/components/availability-edit-modal";
import { getCurrentWeek, formatWeekRange, formatDate, isToday } from "@/lib/types";
import type { TeamMember, WeeklyAvailability, DayAvailability } from "@shared/schema";
import type { Day } from "@/lib/types";

interface WeeklyGridProps {
  teamMembers: TeamMember[];
  selectedDay: Day;
  onDaySelect: (day: Day) => void;
  onSuccess: (message: string) => void;
}

export function WeeklyGrid({ teamMembers, selectedDay, onDaySelect, onSuccess }: WeeklyGridProps) {
  const [currentWeek, setCurrentWeek] = useState(() => getCurrentWeek());
  const [editingAvailability, setEditingAvailability] = useState<{
    member: TeamMember;
    day: Day;
    availability: DayAvailability;
  } | null>(null);

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newStart = new Date(currentWeek.start);
    newStart.setDate(newStart.getDate() + (direction === 'next' ? 7 : -7));
    
    const newCurrentWeek = getCurrentWeek();
    newCurrentWeek.start = newStart;
    
    const newEnd = new Date(newStart);
    newEnd.setDate(newStart.getDate() + 6);
    newCurrentWeek.end = newEnd;
    
    newCurrentWeek.days.forEach((day, index) => {
      const date = new Date(newStart);
      date.setDate(newStart.getDate() + index);
      day.date = date;
    });
    
    setCurrentWeek(newCurrentWeek);
  };

  const getAvailabilityIcon = (availability: DayAvailability) => {
    switch (availability?.status) {
      case "available":
        return "✓";
      case "partial":
        return "⏰";
      case "unavailable":
      default:
        return "✗";
    }
  };

  const getAvailabilityText = (availability: DayAvailability) => {
    if (!availability || availability.status === "unavailable") {
      return availability?.notes || "Off";
    }
    if (availability.startTime && availability.endTime) {
      return `${availability.startTime}-${availability.endTime}`;
    }
    return availability.status === "available" ? "Available" : "Partial";
  };

  const getAvailabilityClass = (availability: DayAvailability) => {
    switch (availability?.status) {
      case "available":
        return "availability-available";
      case "partial":
        return "availability-partial";
      case "unavailable":
      default:
        return "availability-unavailable";
    }
  };

  const getDayClass = (day: Day) => {
    return `day-${day}`;
  };

  const getDefaultAvatar = (name: string) => {
    const colors = ["bg-red-400", "bg-blue-400", "bg-green-400", "bg-yellow-400", "bg-purple-400", "bg-pink-400"];
    const colorIndex = name.charCodeAt(0) % colors.length;
    return colors[colorIndex];
  };

  const handleAvailabilityClick = (member: TeamMember, day: Day) => {
    const availability = (member.availability as WeeklyAvailability)[day] || { status: "unavailable" };
    setEditingAvailability({ member, day, availability });
  };

  const handleEditClose = () => {
    setEditingAvailability(null);
  };

  const handleEditSuccess = (message: string) => {
    setEditingAvailability(null);
    onSuccess(message);
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-gray-200/50 p-6">
      {/* Week Navigation */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigateWeek('prev')}
            className="rounded-full bg-gray-100 hover:bg-gray-200"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800">
              Week of {formatWeekRange(currentWeek.start, currentWeek.end)}
            </h2>
            <p className="text-gray-600 mt-1">Click on any day to view details</p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigateWeek('next')}
            className="rounded-full bg-gray-100 hover:bg-gray-200"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-4 h-4 bg-green-400 rounded-full"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-4 h-4 bg-yellow-400 rounded-full"></div>
            <span>Partial</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-4 h-4 bg-red-400 rounded-full"></div>
            <span>Unavailable</span>
          </div>
        </div>
      </div>
      
      {/* Availability Grid */}
      <div className="grid-availability">
        {/* Header Row */}
        <div className="font-semibold text-gray-700 flex items-center justify-center">
          Team Members
        </div>
        
        {/* Day Headers */}
        {currentWeek.days.map((day) => (
          <div
            key={day.day}
            className={`${getDayClass(day.day)} day-header rounded-2xl p-4 text-center cursor-pointer ${
              selectedDay === day.day ? 'ring-2 ring-blue-500' : ''
            } ${isToday(day.date) ? 'ring-2 ring-orange-400' : ''}`}
            onClick={() => onDaySelect(day.day)}
          >
            <div className="font-bold text-gray-800 text-lg">{day.label}</div>
            <div className="text-sm text-gray-600 mt-1">{formatDate(day.date)}</div>
          </div>
        ))}
        
        {/* Team Members and Availability */}
        {teamMembers.map((member) => (
          <div key={member.id} className="contents">
            {/* Team Member Card */}
            <div className="team-member-card bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-4 flex items-center space-x-3">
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
                <div className="text-sm text-gray-600">{member.role}</div>
              </div>
            </div>
            
            {/* Availability Blocks */}
            {currentWeek.days.map((day) => {
              const availability = (member.availability as WeeklyAvailability)[day.day] || { status: "unavailable" };
              return (
                <div
                  key={day.day}
                  className={`availability-block rounded-xl p-3 cursor-pointer text-center font-medium shadow-md hover:shadow-lg ${getAvailabilityClass(availability)}`}
                  onClick={() => handleAvailabilityClick(member, day.day)}
                >
                  <div className="mb-1 text-lg">{getAvailabilityIcon(availability)}</div>
                  <div className="text-xs">{getAvailabilityText(availability)}</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Edit Availability Modal */}
      {editingAvailability && (
        <AvailabilityEditModal
          isOpen={true}
          onClose={handleEditClose}
          onSuccess={handleEditSuccess}
          member={editingAvailability.member}
          day={editingAvailability.day}
          availability={editingAvailability.availability}
        />
      )}
    </div>
  );
}
