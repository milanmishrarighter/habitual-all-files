# Daily Journal & Habit Tracker Design Guidelines

## Design Approach
**Utility-Focused Design System Approach** - This is a personal productivity tool where efficiency, readability, and consistent data entry are paramount. Using a clean, systematic approach similar to Linear or Notion for optimal daily use.

## Core Design Elements

### Color Palette
**Dark Mode Primary** (default for personal use):
- Background: 215 25% 12% (deep blue-gray)
- Surface: 215 20% 18% (elevated surfaces)
- Primary: 210 100% 70% (bright blue for actions)
- Text Primary: 210 15% 95% (near white)
- Text Secondary: 210 10% 75% (muted text)
- Success: 120 60% 60% (habit completion)
- Warning: 40 95% 65% (habit warnings)
- Error: 0 75% 65% (missed habits/fines)

**Light Mode** (for mobile/outdoor use):
- Background: 210 25% 98% (soft white)
- Surface: 210 15% 95% (cards/panels)
- Primary: 210 100% 50% (deeper blue)
- Text Primary: 215 25% 15% (dark gray)

### Typography
**Font Stack**: Inter (Google Fonts) for clarity and readability
- Headers: 600 weight, 1.5-2rem sizes
- Body: 400 weight, 0.875-1rem
- Data/Metrics: 500 weight, tabular numbers

### Layout System
**Spacing Units**: Use Tailwind units of 2, 4, 6, and 8 primarily
- Component padding: p-4, p-6
- Section margins: m-6, m-8
- Element spacing: space-y-2, space-y-4
- Container max-width: max-w-6xl for data tables, max-w-2xl for forms

### Component Library

**Navigation**
- Clean tab bar with subtle active state indicators
- Persistent across all 5 pages with clear visual hierarchy

**Forms & Data Entry**
- Large textarea for journal entries with subtle border focus states
- Dropdown menus with clear selected states
- Date picker with intuitive navigation
- Submit buttons with loading states

**Data Displays**
- Clean table design with zebra striping for readability
- Responsive cards for mobile habit tracking
- Progress indicators for habit completion
- Clear status badges (completed/missed/partial)

**Charts & Visualizations**
- Simple line charts for habit trends
- Calendar heatmap for journal consistency
- Clean bar charts for weekly/monthly summaries
- Minimal color usage focusing on data clarity

### Page-Specific Design Notes

**Tab 1 (Entry)**: Large, comfortable writing space with habit tracker grid below
**Tab 2 (Data View)**: Dense but readable table with filtering/sorting
**Tab 3 (Fines)**: Clear warning cards with actionable information
**Tab 4 (Settings)**: Form-focused layout with clear sections
**Tab 5 (Charts)**: Dashboard-style layout with multiple visualization widgets

### Mobile Considerations
- Touch-friendly tap targets (minimum 44px)
- Swipeable date navigation
- Collapsible sections for habit lists
- Optimized keyboard input for text entries

### Key Interactions
- Smooth transitions between dates
- Auto-save indicators for peace of mind
- Clear feedback for successful submissions
- Offline-capable with sync indicators

**No Images Required** - This is a data-focused productivity tool that relies on clean interface design rather than imagery.