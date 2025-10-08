"use client"
import { useState, useEffect } from "react"

// Reusable Progress Bar Component
const ProgressBar = ({ passengerCount, totalSeats }) => {
  const percentage = Math.min((passengerCount / totalSeats) * 100, 100)

  const progressColor =
    passengerCount / totalSeats < 0.5
      ? "bg-gradient-to-r from-green-400 to-green-600"
      : passengerCount / totalSeats < 0.8
      ? "bg-gradient-to-r from-yellow-400 to-yellow-600"
      : "bg-gradient-to-r from-red-400 to-red-600"

  return (
    <div className="flex items-center gap-4">
      <div className="flex-1 h-6 bg-gray-200 rounded-full overflow-hidden shadow-inner">
        <div
          className={`h-6 rounded-full transition-all duration-700 ${progressColor}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <div className="text-gray-800 font-semibold">
        {passengerCount} / {totalSeats}
      </div>
    </div>
  )
}

// Reusable Seat Component with dynamic color
const Seat = ({ number, active, occupancy }) => {
  // occupancy: 0-1 (percentage filled)
  let colorClass = "bg-gray-200"

  if (active) {
    if (occupancy < 0.5) colorClass = "bg-green-500"
    else if (occupancy < 0.8) colorClass = "bg-yellow-400"
    else colorClass = "bg-red-500"
  }

  return (
    <div
      className={`w-12 h-12 rounded-lg border flex items-center justify-center font-bold transition-all duration-500 ${colorClass}`}
    >
      {number}
    </div>
  )
}

export default function PassengerCount() {
  const [passengerCount, setPassengerCount] = useState(0)
  const totalSeats = 46

  // Fetch passenger count from backend
  useEffect(() => {
    const fetchPassengerCount = async () => {
      try {
        const res = await fetch("http://localhost:8000/bus/passengers")
        const data = await res.json()
        setPassengerCount(data.passengers)
      } catch (error) {
        console.error("Error fetching passenger count:", error)
      }
    }

    fetchPassengerCount()
    const interval = setInterval(fetchPassengerCount, 1000)
    return () => clearInterval(interval)
  }, [])

  // Generate seats array
  const seats = Array.from({ length: totalSeats }, (_, i) => ({
    number: i + 1,
    active: i < passengerCount,
  }))

  // Seat layout
  const firstRow = [seats[0]]
  const middleRows = []
  let remainingSeats = seats.slice(1, totalSeats - 5)
  while (remainingSeats.length) middleRows.push(remainingSeats.splice(0, 4))
  const lastRow = seats.slice(totalSeats - 5)

  const full = passengerCount === totalSeats

  // Compute row occupancy for coloring
  const getRowOccupancy = (row) => {
    const filled = row.filter((seat) => seat.active).length
    return filled / row.length
  }

  return (
    <div className="flex flex-col lg:flex-row gap-10">
      {/* Left side: Progress bar + seats */}
      <div className="flex-1 space-y-8">
        <h2 className="text-2xl font-bold text-gray-900">Passenger Count</h2>
        <ProgressBar passengerCount={passengerCount} totalSeats={totalSeats} />

        {/* Seat Layout */}
        <div className="flex justify-center">
          <div className="w-fit space-y-6 mt-6">
            {/* First row */}
            <div className="flex gap-6 justify-start">
              {firstRow.map((seat) => (
                <Seat key={seat.number} number={seat.number} active={seat.active} occupancy={getRowOccupancy(firstRow)} />
              ))}
            </div>

            {/* Middle rows */}
            {middleRows.map((row, idx) => {
              const occupancy = getRowOccupancy(row)
              return (
                <div key={idx} className="flex gap-6">
                  <div className="flex gap-6">
                    {row.slice(0, 2).map((seat) => (
                      <Seat key={seat.number} number={seat.number} active={seat.active} occupancy={occupancy} />
                    ))}
                  </div>
                  <div className="flex gap-6 ml-16">
                    {row.slice(2, 4).map((seat) => (
                      <Seat key={seat.number} number={seat.number} active={seat.active} occupancy={occupancy} />
                    ))}
                  </div>
                </div>
              )
            })}

            {/* Last row */}
            <div className="flex gap-6 justify-start mt-2">
              {lastRow.map((seat) => (
                <Seat key={seat.number} number={seat.number} active={seat.active} occupancy={getRowOccupancy(lastRow)} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Camera feed */}
      <div className="flex-1 flex justify-center">
        <div className="w-full h-64 lg:h-[450px] mt-8 lg:mt-44 rounded-lg overflow-hidden shadow-lg">
          <img
            src="http://localhost:8000/bus/camera_feed"
            alt="Live Camera Feed"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  )
}
