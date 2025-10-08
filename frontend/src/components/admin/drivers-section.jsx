"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertCircle, AlertTriangle, Info } from "lucide-react" // icons

function DriversSection() {
  const [alerts, setAlerts] = useState([])
  const [lastAlertTime, setLastAlertTime] = useState(null)
  const [open, setOpen] = useState(false)

  const driver = {
    name: "Mukti Singh",
    busNo: "OD-15-B-1234",
    license: "DL-09-2025-XYZ",
    age: 38,
    experience: "12 years",
  }

  const beep = typeof Audio !== "undefined" ? new Audio("/beep.mp3") : null

  // Fetch alerts periodically
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5005/alerts")
        const data = await res.json()
        if (data.length > 0) {
          const latest = data[data.length - 1]
          if (latest.timestamp !== lastAlertTime) {
            setAlerts(data)
            setLastAlertTime(latest.timestamp)
            beep?.play()
          }
        }
      } catch (err) {
        console.error("❌ Error fetching alerts:", err)
      }
    }
    const interval = setInterval(fetchAlerts, 3000)
    return () => clearInterval(interval)
  }, [lastAlertTime])

  const getAlertStyle = (type) => {
    switch (type.toLowerCase()) {
      case "high":
        return { bg: "bg-red-50", border: "border-red-500", icon: <AlertCircle className="w-4 h-4 text-red-500" /> }
      case "medium":
        return { bg: "bg-yellow-50", border: "border-yellow-400", icon: <AlertTriangle className="w-4 h-4 text-yellow-500" /> }
      default:
        return { bg: "bg-blue-50", border: "border-blue-400", icon: <Info className="w-4 h-4 text-blue-500" /> }
    }
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 p-2 md:p-4">
      {/* Left Column: Driver Info + Alerts */}
      <div className="flex flex-col gap-4 md:w-1/2">
        {/* Driver Info */}
        <Card className="p-4 shadow-lg rounded-xl bg-gradient-to-r from-indigo-50 to-white">
          <h2 className="text-xl font-bold mb-3 text-indigo-700">Driver Info</h2>
          <p>
            <strong>Name:</strong>{" "}
            <Button variant="link" className="text-indigo-600 p-0" onClick={() => setOpen(true)}>
              {driver.name}
            </Button>
          </p>
          <p><strong>Bus No:</strong> {driver.busNo}</p>
          <p><strong>License:</strong> {driver.license}</p>
          <p><strong>Age:</strong> {driver.age}</p>
          <p><strong>Experience:</strong> {driver.experience}</p>
        </Card>

        {/* Alerts */}
        <Card className="p-4 flex-1 max-h-[300px] md:max-h-[500px] overflow-y-auto shadow-lg rounded-xl">
          <h2 className="text-xl font-bold mb-3 text-red-600">Live Alerts</h2>
          {alerts.length === 0 ? (
            <p className="text-gray-500 text-sm">No alerts yet</p>
          ) : (
            alerts.map((a, i) => {
              const style = getAlertStyle(a.type)
              return (
                <div
                  key={i}
                  className={`flex items-center gap-2 p-2 mb-2 border-l-4 rounded-md ${style.bg} ${style.border}`}
                >
                  {style.icon}
                  <span className="font-semibold text-sm">{a.type}</span>
                  <span className="ml-auto text-xs text-gray-500">{a.timestamp}</span>
                </div>
              )
            })
          )}
        </Card>
      </div>

      {/* Right Column: Live Camera */}
      <Card className="md:w-1/2 shadow-lg rounded-xl overflow-hidden">
        <h2 className="text-xl font-bold p-4 border-b text-green-700">Live Camera</h2>
        <img
          src="http://127.0.0.1:5005/video_feed"
          alt="Live Camera"
          className="w-full h-[300px] md:h-[500px] object-cover"
        />
      </Card>

      {/* Modal for Driver Features */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{driver.name} - Detected Features</DialogTitle>
          </DialogHeader>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>Drowsiness Detection</li>
            <li>Yawning & Fatigue</li>
            <li>Head Slump Monitoring</li>
            <li>Heart Attack Symptoms</li>
            <li>Loss of Consciousness</li>
            <li>Phone Usage Detection</li>
            <li>Facial Grimacing</li>
          </ul>
          <div className="flex justify-end mt-4">
            <Button onClick={() => setOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Export as both default and named
export default DriversSection
export { DriversSection as DriversSectionComponent }
