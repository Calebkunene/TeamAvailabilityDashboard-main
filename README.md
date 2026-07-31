# Team Availability Dashboard

An animated, ADHD-friendly team availability dashboard with real-time editing, CSV upload, and dynamic team management built with React and Express.

## Features

✅ **Animated Weekly View**
- Colorful, pastel-colored columns for each day (Monday-Sunday)
- Smooth animations and hover effects
- Color-coded availability blocks (green=available, yellow=partial, red=unavailable)

✅ **Live Availability Editing**
- Click on any availability block to edit
- Set custom time ranges (e.g., 8AM-5PM)
- Real-time dashboard updates

✅ **Dynamic Animated Header**
- Shows "Who's Available Today" with team member avatars
- Updates dynamically when clicking different days
- Floating animations for visual appeal

✅ **Team Member Management**
- Add new team members with custom avatars
- Edit roles, shifts, and availability
- Upload custom avatar images
- Delete team members with confirmation

✅ **Bulk CSV Upload**
- Upload CSV files to add multiple team members
- Validation and error handling
- Preview changes before applying

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Express, TypeScript
- **Database**: JSON file storage with in-memory caching
- **File Uploads**: Multer for avatar and CSV handling
- **Animations**: CSS animations and transitions
- **State Management**: React Query for server state

## Installation

1. Clone the repository (replace `<your-repo-url>` with your repository's actual URL):
```bash
git clone <your-repo-url>
cd team-availability-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5000`

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── lib/            # Utility functions and types
│   │   └── hooks/          # Custom React hooks
├── server/                 # Express backend
│   ├── data/              # JSON data storage
│   ├── uploads/           # File uploads (avatars, CSVs)
│   ├── routes.ts          # API routes
│   └── storage.ts         # Data storage interface
├── shared/                # Shared types and schemas
└── components.json        # shadcn/ui configuration
```

## API Endpoints

- `GET /api/team-members` - Get all team members
- `POST /api/team-members` - Create new team member
- `PUT /api/team-members/:id` - Update team member
- `DELETE /api/team-members/:id` - Delete team member
- `POST /api/availability` - Update member availability
- `POST /api/upload-avatar` - Upload avatar image
- `POST /api/upload-csv` - Upload CSV file

## CSV Format

When uploading team data via CSV, use this format:

```csv
name,role,email,monday,tuesday,wednesday,thursday,friday,saturday,sunday
John Doe,Developer,john@example.com,9:00-17:00,9:00-17:00,9:00-17:00,9:00-17:00,9:00-17:00,off,off
Jane Smith,Designer,jane@example.com,10:00-18:00,10:00-18:00,10:00-18:00,10:00-18:00,10:00-14:00,off,off
```

- Time format: `HH:MM-HH:MM` (e.g., `9:00-17:00`)
- For unavailable days, use `off` or `unavailable`
- For partial days, use shorter time ranges (e.g., `9:00-12:00`)

## Development

To start the development server:

```bash
npm run dev
```

This will start both the frontend (Vite) and backend (Express) servers concurrently.

## Production Build

```bash
npm run build
npm start
```

## Environment Variables

The application uses the following environment variables:

- `NODE_ENV` - Environment mode (development/production)
- `PORT` - Server port (defaults to 5000)

## Features in Detail

### ADHD-Friendly Design
- Soft, pastel color palette to reduce visual overwhelm
- Smooth animations that provide feedback without being distracting
- Clear visual hierarchy with consistent spacing
- Hover effects that provide immediate feedback
- Large, clickable areas for easy interaction

### Real-Time Updates
- All availability changes update immediately across the dashboard
- React Query handles caching and synchronization
- Optimistic updates for smooth user experience

### Responsive Design
- Mobile-friendly layout that adapts to different screen sizes
- Touch-friendly interactions for mobile devices
- Collapsible grid layout on smaller screens

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.