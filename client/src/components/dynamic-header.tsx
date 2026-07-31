import { useMemo } from "react";
import type { TeamMember, WeeklyAvailability } from "@shared/schema";
import type { Day } from "@/lib/types";

interface DynamicHeaderProps {
  teamMembers: TeamMember[];
  selectedDay: Day;
}

export function DynamicHeader({ teamMembers, selectedDay }: DynamicHeaderProps) {
  const availableMembers = useMemo(() => {
    return teamMembers.filter(member => {
      const availability = member.availability as WeeklyAvailability;
      const dayAvailability = availability[selectedDay];
      return dayAvailability?.status === "available";
    });
  }, [teamMembers, selectedDay]);

  const getDefaultAvatar = (name: string) => {
    const colors = ["bg-red-400", "bg-blue-400", "bg-green-400", "bg-yellow-400", "bg-purple-400", "bg-pink-400"];
    const colorIndex = name.charCodeAt(0) % colors.length;
    return colors[colorIndex];
  };

  return (
    <div className="bg-gradient-to-r from-yellow-100 via-orange-100 to-red-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <div className="inline-flex items-center bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-lg">
            <div className="flex -space-x-2 mr-4">
              {availableMembers.slice(0, 3).map((member, index) => (
                <div
                  key={member.id}
                  className={`w-12 h-12 rounded-full border-3 border-white shadow-md flex items-center justify-center text-white font-bold animate-float ${
                    member.avatar ? "" : getDefaultAvatar(member.name)
                  }`}
                  style={{ animationDelay: `${index}s` }}
                >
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
              ))}
              {availableMembers.length > 3 && (
                <div className="w-12 h-12 rounded-full border-3 border-white shadow-md bg-gray-400 flex items-center justify-center text-white font-bold">
                  +{availableMembers.length - 3}
                </div>
              )}
            </div>
            <div className="text-left">
              <div className="text-3xl font-bold text-gray-800 mb-1">
                <span className="text-red-500">{availableMembers.length}</span> Team Members
              </div>
              <div className="text-lg font-medium text-gray-600">
                Available {selectedDay === "monday" ? "Today" : `on ${selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}`}!
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
