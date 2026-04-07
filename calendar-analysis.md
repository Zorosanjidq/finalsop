# Calendar Data Flow Analysis

## 1. Data Source

**Database Query Location**: `src/components/BigCalendarContainer.tsx` lines 84-95

```typescript
// For teacher view
dataRes = await prisma.lesson.findMany({
  where: {
    teacherId: teacherIdToUse,
  },
});

// For class view  
dataRes = await prisma.lesson.findMany({
  where: {
    classId: id as number,
  },
});
```

**Sample Lesson Object from Database**:
```json
{
  "id": 1738,
  "name": "Mathematics - Class 6A",
  "day": "MONDAY", 
  "timeSlot": "PERIOD_1_8_00_9_00",
  "subjectId": 117,
  "classId": 95,
  "teacherId": "teacher1"
}
```

## 2. Transformation Logic

**Location**: `src/components/BigCalendarContainer.tsx` lines 97-111

```typescript
const data = dataRes.map((lesson, index) => {
  const dayNumber = getDayNumber(lesson.day);  // MONDAY -> 1
  const { startHour, endHour } = getTimeSlotHours(lesson.timeSlot); // PERIOD_1_8_00_9_00 -> {8, 9}

  // Create dates with index as milliseconds for uniqueness
  const start = new Date(2024, 0, dayNumber, startHour, 0, 0, index);
  const end = new Date(2024, 0, dayNumber, endHour, 0, 0, index);

  return {
    id: `lesson-${lesson.id}-${index}`,
    title: lesson.name,  // "Mathematics - Class 6A"
    start,
    end,
  };
});
```

## 3. Schedule Adjustment

**Location**: `src/lib/utils.ts` lines 13-44

```typescript
export const adjustScheduleToCurrentWeek = (lessons) => {
  const latestMonday = getLatestMonday();
  
  return lessons.map((lesson) => {
    // Adjust dates to current week
    const adjustedStartDate = new Date(latestMonday);
    // ... time adjustment logic
    return {
      title: lesson.title,
      start: adjustedStartDate,
      end: adjustedEndDate,
    };
  });
};
```

## 4. Deduplication Logic

**Location**: `src/components/BigCalendarContainer.tsx` lines 115-125

```typescript
const uniqueSchedule = schedule.filter(
  (event, index, self) =>
    index ===
    self.findIndex(
      (e) =>
        e.title === event.title &&
        e.start.getTime() === event.start.getTime() &&
        e.end.getTime() === event.end.getTime(),
    ),
);
```

## 5. Root Causes Identified

### A. Multiple Lessons in Same Time Slot
**Issue**: Database contains 5 lessons per time slot (different classes/teachers)
```
MONDAY-PERIOD_1_8_00_9_00 (5 lessons):
  - Mathematics - Class 6A (Teacher: Rajesh)
  - Mathematics - Class 7A (Teacher: Rajesh) 
  - Mathematics - Class 8A (Teacher: Rajesh)
  - Mathematics - Class 9A (Teacher: Rajesh)
  - Mathematics - Class 10A (Teacher: Rajesh)
```

### B. Calendar Receives ALL Lessons
**Problem**: When viewing a teacher's schedule, the calendar gets ALL lessons for that teacher across ALL classes, not filtered by specific context.

### C. No Time Slot Collision Handling
**Problem**: React Big Calendar displays overlapping events vertically, creating visual clutter.

### D. Title Construction
**Current**: `title: lesson.name` → "Mathematics - Class 6A"
**Issue**: When multiple same-subject lessons overlap, appears as repeated text.

## 6. Data Flow Summary

```
Database (Lesson table) 
    ↓ prisma.lesson.findMany()
BigCalendarContainer (maps lessons → events)
    ↓ adjustScheduleToCurrentWeek()
Calendar Events Array 
    ↓ deduplication filter
BigCalendar Component (React Big Calendar)
    ↓ renders overlapping events
UI (overlapping "Math Math Math" etc.)
```

## 7. Key Problems

1. **No filtering by context** - All lessons shown regardless of user role
2. **No time slot collision resolution** - Multiple events in same slot overlap
3. **Poor event title formatting** - Repetitive subject names
4. **Database structure** - 5 classes share same schedule structure

## 8. Sample Event Object Passed to Calendar

```javascript
{
  id: "lesson-1738-0",
  title: "Mathematics - Class 6A", 
  start: Mon Apr 07 2025 08:00:00 (current week Monday)
  end: Mon Apr 07 2025 09:00:00
}
```

The calendar receives multiple such objects with same time but different class names, causing the overlapping display issues.
