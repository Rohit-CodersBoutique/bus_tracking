// frontend/src/app/api/routes/route.js
import { NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';

export async function GET() {
  try {
    // Try to read route data from public/routes directory
    const routesDir = path.join(process.cwd(), 'public', 'routes');
    
    // First try to read the main route file
    let routeData = null;
    const routeFiles = ['route_1.json', 'angul_realistic_routes_clean.json', 'bus_schedules.json'];
    
    for (const fileName of routeFiles) {
      try {
        const filePath = path.join(routesDir, fileName);
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const data = JSON.parse(fileContent);
        
        if (fileName === 'route_1.json' && data.routes) {
          routeData = data;
          break;
        } else if (fileName === 'angul_realistic_routes_clean.json' && data.routes) {
          routeData = data;
          break;
        } else if (fileName === 'bus_schedules.json' && data.buses) {
          // Convert bus schedules to route format
          routeData = {
            routes: data.buses.map(bus => ({
              route_id: bus.route_id || `route_${bus.id}`,
              polyline: bus.route_polyline || [],
              stops: bus.stops || []
            }))
          };
          break;
        }
      } catch (error) {
        console.log(`Could not read ${fileName}:`, error.message);
        continue;
      }
    }
    
    // If no route data found, return fallback data for Angul
    if (!routeData) {
      routeData = {
        routes: [
          {
            route_id: "route_1",
            name: "Angul Main Route",
            polyline: [
              [20.8379, 85.0978],  // Angul Bus Stand
              [20.8390, 85.1000],  // Towards College Chowk
              [20.8405, 85.1030],  // College Chowk
              [20.8450, 85.1045],  // Midway
              [20.8480, 85.1060],  // Station Road
              [20.8420, 85.1150],  // Talcher Road Crossing
              [20.8350, 85.1300]   // Industrial Estate
            ],
            stops: [
              {id: "stop_1", name: "Angul Bus Stand", lat: 20.8379, lon: 85.0978},
              {id: "stop_2", name: "College Chowk", lat: 20.8405, lon: 85.1030},
              {id: "stop_3", name: "Station Road", lat: 20.8480, lon: 85.1060},
              {id: "stop_4", name: "Talcher Road Crossing", lat: 20.8420, lon: 85.1150},
              {id: "stop_5", name: "Industrial Estate", lat: 20.8350, lon: 85.1300}
            ]
          }
        ]
      };
    }
    
    return NextResponse.json(routeData);
  } catch (error) {
    console.error('Error in routes API:', error);
    
    // Return fallback data
    return NextResponse.json({
      routes: [
        {
          route_id: "route_1",
          name: "Angul Main Route",
          polyline: [
            [20.8379, 85.0978],
            [20.8405, 85.1030], 
            [20.8480, 85.1060],
            [20.8420, 85.1150],
            [20.8350, 85.1300]
          ],
          stops: [
            {id: "stop_1", name: "Angul Bus Stand", lat: 20.8379, lon: 85.0978},
            {id: "stop_2", name: "College Chowk", lat: 20.8405, lon: 85.1030},
            {id: "stop_3", name: "Station Road", lat: 20.8480, lon: 85.1060},
            {id: "stop_4", name: "Talcher Road Crossing", lat: 20.8420, lon: 85.1150},
            {id: "stop_5", name: "Industrial Estate", lat: 20.8350, lon: 85.1300}
          ]
        }
      ]
    });
  }
}