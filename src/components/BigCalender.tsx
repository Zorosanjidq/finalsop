"use client";

import { Calendar, momentLocalizer, View, Views, DateLocalizer, HeaderProps } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useState } from "react";

const localizer = momentLocalizer(moment);

// Custom styles to handle overlapping events better
const customStyles = `
  .rbc-event {
    border: none !important;
    padding: 2px 4px !important;
    font-size: 12px !important;
    border-radius: 4px !important;
  }
  
  .rbc-event-label {
    display: none !important;
  }
  
  .rbc-event-content {
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }
  
  .rbc-day-slot .rbc-events-container {
    overflow: visible !important;
  }

  .custom-calendar-wrapper {
    border: 1px solid #ddd;
    border-radius: 8px;
    overflow: hidden;
    background: white;
    display: flex;
    flex-direction: column;
  }

  .custom-calendar-wrapper .rbc-calendar {
    border: none;
    border-radius: 0;
    flex: 1;
  }

  .custom-calendar-wrapper .rbc-toolbar {
    background: white;
    padding: 12px 16px;
    border-bottom: 1px solid #ddd;
  }

  /* Hide default headers */
  .custom-calendar-wrapper .rbc-time-view .rbc-header {
    display: none !important;
  }

  .custom-calendar-wrapper .rbc-month-view,
  .custom-calendar-wrapper .rbc-time-view,
  .custom-calendar-wrapper .rbc-agenda-view {
    border-radius: 0;
  }

  /* Adjust time column width */
  .custom-calendar-wrapper .rbc-time-view .rbc-time-gutter,
  .custom-calendar-wrapper .rbc-time-view .rbc-day-gutter {
    width: 70px;
  }

  /* Custom header row - FIXED */
  .custom-header-row {
    display: flex !important;
    flex-direction: row !important;
    background-color: #f8f9fa !important;
    border-bottom: 2px solid #ddd !important;
    width: 100% !important;
    min-height: 50px !important;
  }

  .custom-time-gutter {
    width: 70px !important;
    flex-shrink: 0 !important;
    border-right: 1px solid #e9ecef !important;
  }

  .custom-day-header {
    flex: 1 !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 8px 4px !important;
    border-right: 1px solid #e9ecef !important;
    min-height: 50px !important;
    box-sizing: border-box !important;
  }

  .custom-day-header:last-child {
    border-right: none !important;
  }

  .custom-day-name {
    font-weight: 600 !important;
    font-size: 13px !important;
    color: #2c3e50 !important;
    margin-bottom: 2px !important;
    line-height: 1.2 !important;
  }

  .custom-day-date {
    font-size: 11px !important;
    color: #6c757d !important;
    font-weight: 400 !important;
    line-height: 1.2 !important;
  }
`;

// Custom header component
const CustomHeader = ({ date, localizer }: HeaderProps) => {
  const dayName = localizer.format(date, 'EEE');
  const dayDate = localizer.format(date, 'dd');
  
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '8px 4px',
      backgroundColor: '#f8f9fa',
      borderBottom: '2px solid #ddd',
      minHeight: '50px'
    }}>
      <div style={{
        fontWeight: 600,
        fontSize: '13px',
        color: '#2c3e50',
        marginBottom: '2px',
        lineHeight: '1.2'
      }}>
        {dayName}
      </div>
      <div style={{
        fontSize: '11px',
        color: '#6c757d',
        fontWeight: 400,
        lineHeight: '1.2'
      }}>
        {dayDate}
      </div>
    </div>
  );
};

// Custom toolbar component
const CustomToolbar = ({ label, onView, view }: { label: string; onView: (view: View) => void; view: View }) => {
  return (
    <div className="rbc-toolbar">
      <span className="rbc-toolbar-label">{label}</span>
      <div className="rbc-btn-group">
        <button 
          type="button" 
          className={view === 'work_week' ? 'rbc-active' : ''}
          onClick={() => onView(Views.WORK_WEEK)}
        >
          Work Week
        </button>
        <button 
          type="button" 
          className={view === 'day' ? 'rbc-active' : ''}
          onClick={() => onView(Views.DAY)}
        >
          Day
        </button>
      </div>
    </div>
  );
};

const BigCalendar = ({
  data,
}: {
  data: { id?: string; title: string; start: Date; end: Date }[];
}) => {
  const [view, setView] = useState<View>(Views.WORK_WEEK);
  const [currentDate, setCurrentDate] = useState(new Date());

  const handleOnChangeView = (selectedView: View) => {
    setView(selectedView);
  };

  // Get the week dates for headers
  const getWeekDates = () => {
    const dates = [];
    const startOfWeek = moment(currentDate).startOf('week').add(1, 'day'); // Start from Monday
    
    for (let i = 0; i < 5; i++) { // Monday to Friday
      const date = startOfWeek.clone().add(i, 'days');
      dates.push({
        dayName: date.format('ddd'), // Use 'ddd' instead of 'EEE'
        dayDate: date.format('D'),    // Use 'D' instead of 'dd'
        fullDate: date.toDate()
      });
    }
    
    return dates;
  };

  // Inject custom styles
  if (typeof window !== 'undefined') {
    const styleId = 'calendar-custom-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = customStyles;
      document.head.appendChild(style);
    }
  }

  const weekDates = getWeekDates();

  return (
    <div className="custom-calendar-wrapper">
      {/* Custom header row for work week view */}
      {view === Views.WORK_WEEK && (
        <div className="custom-header-row">
          <div className="custom-time-gutter"></div>
          {weekDates.map((dateInfo, index) => (
            <div key={index} className="custom-day-header">
              <div className="custom-day-name">{dateInfo.dayName}</div>
              <div className="custom-day-date">{dateInfo.dayDate}</div>
            </div>
          ))}
        </div>
      )}
      
      <Calendar
        localizer={localizer}
        events={data}
        startAccessor="start"
        endAccessor="end"
        views={["work_week", "day"]}
        view={view}
        style={{ height: view === Views.WORK_WEEK ? "calc(98% - 50px)" : "98%" }}
        onView={handleOnChangeView}
        onNavigate={(date) => setCurrentDate(date)}
        min={new Date(2024, 0, 1, 8, 0, 0)} // 8:00 AM
        max={new Date(2024, 0, 1, 16, 0, 0)} // 4:00 PM
        step={60}
        timeslots={1}
        popup
        onSelectEvent={(event) => console.log("Event selected:", event)}
        components={{
          toolbar: CustomToolbar,
        }}
      />
    </div>
  );
};

export default BigCalendar;
