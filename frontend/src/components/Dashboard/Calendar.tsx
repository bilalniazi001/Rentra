import React, { useState } from 'react';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Mock bookings for visualization
  const mockBookings = [
    { id: 1, title: 'Civic (LEC-1234)', date: new Date(2026, 3, 10), status: 'ACTIVE' },
    { id: 2, title: 'Corolla (ABC-5678)', date: new Date(2026, 3, 15), status: 'DRAFT' },
    { id: 3, title: 'Swift (XYZ-9012)', date: new Date(2026, 3, 22), status: 'COMPLETED' },
  ];

  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const renderDays = () => {
    const days = [];
    const totalDays = daysInMonth(currentDate.getMonth(), currentDate.getFullYear());
    const startDay = firstDayOfMonth(currentDate.getMonth(), currentDate.getFullYear());

    // Padding for previous month
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-32 border-b border-r border-rentra-gray bg-gray-50/50"></div>);
    }

    // Actual days
    for (let d = 1; d <= totalDays; d++) {
      const isToday = d === new Date().getDate() && 
                      currentDate.getMonth() === new Date().getMonth() &&
                      currentDate.getFullYear() === new Date().getFullYear();
      
      const dayBookings = mockBookings.filter(b => 
        b.date.getDate() === d && 
        b.date.getMonth() === currentDate.getMonth() && 
        b.date.getFullYear() === currentDate.getFullYear()
      );

      days.push(
        <div key={d} className={`h-32 border-b border-r border-rentra-gray p-2 transition-colors hover:bg-gray-50 cursor-pointer relative`}>
          <div className="flex justify-between items-start">
            <span className={`text-sm font-bold ${isToday ? 'bg-rentra-blue text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-rentra-blue-dark'}`}>
              {d}
            </span>
          </div>
          
          <div className="mt-2 space-y-1">
            {dayBookings.map((b) => (
              <div key={b.id} className={`text-[9px] font-bold p-1 rounded truncate shadow-sm text-white ${
                b.status === 'ACTIVE' ? 'bg-rentra-blue' : 
                b.status === 'DRAFT' ? 'bg-rentra-red' : 
                'bg-green-600'
              }`}>
                {b.title}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return days;
  };

  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));

  return (
    <div className="bg-white rounded-xl shadow-sm border border-rentra-gray overflow-hidden">
      {/* Calendar Header */}
      <div className="p-6 border-b border-rentra-gray flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-rentra-blue-dark">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
          <p className="text-gray-500 text-sm">Monthly Booking Schedule</p>
        </div>
        <div className="flex space-x-2">
          <button onClick={prevMonth} className="p-2 border border-rentra-gray rounded hover:bg-gray-50 text-rentra-blue">←</button>
          <button onClick={nextMonth} className="p-2 border border-rentra-gray rounded hover:bg-gray-50 text-rentra-blue">→</button>
          <button className="bg-rentra-blue text-white px-4 py-2 rounded font-bold text-sm ml-4">+ New Booking</button>
        </div>
      </div>

      {/* Week Day Labels */}
      <div className="grid grid-cols-7 bg-rentra-gray border-b border-rentra-gray">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="py-2 text-center text-[10px] uppercase font-bold text-gray-500 tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 border-l">
        {renderDays()}
      </div>
    </div>
  );
};

export default Calendar;
