
import express from "express";

const app = express();
const PORT = 4500;

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.use(express.json());

let rooms = [
    { id: 1, name: "Cozy Standard", type: "Standard", view: "City View", pricePerNight: 2500, roomsLeft: 6 },
    { id: 2, name: "Royal Deluxe", type: "Deluxe", view: "Sea View", pricePerNight: 4500, roomsLeft: 0 },
    { id: 3, name: "Garden Standard", type: "Standard", view: "Garden View", pricePerNight: 2800, roomsLeft: 4 },
    { id: 4, name: "Ocean Deluxe", type: "Deluxe", view: "Sea View", pricePerNight: 5200, roomsLeft: 2 },
    { id: 5, name: "Presidential Suite", type: "Suite", view: "City View", pricePerNight: 9000, roomsLeft: 1 },
    { id: 6, name: "Family Suite", type: "Suite", view: "Garden View", pricePerNight: 7500, roomsLeft: 0 }
];

app.get("/", (req, res) => {
    res.send("<h1>Welcome to Grand Hotel</h1>");
});

app.get("/facilities", (req, res) => {
    res.send(`
        <h1>Grand Hotel</h1>
        <h2>Hotel Facilities</h2>
        <p>Check-in: 12:00 PM</p>
        <p>Check-out: 11:00 AM</p>
        <ul>
            <li>Free Wi-Fi</li>
            <li>Swimming Pool</li>
            <li>Restaurant</li>
            <li>Room Service</li>
            <li>Parking</li>
        </ul>
    `);
});

app.get("/rooms", (req, res) => {
    res.json(rooms);
});

app.get("/rooms/available", (req, res) => {
    const availableRooms = rooms.filter(room => room.roomsLeft > 0);
    res.json(availableRooms);
});

app.get("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);
    const room = rooms.find(r => r.id === id);

    if (!room) {
        return res.status(404).json({ message: "Room not found" });
    }

    res.json(room);
});

app.post("/rooms", (req, res) => {
    const { id, name, type, view, pricePerNight, roomsLeft } = req.body;

    if (
        id === undefined || name === undefined ||
        type === undefined || view === undefined ||
        pricePerNight === undefined || roomsLeft === undefined
    ) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    if (
        !Number.isInteger(Number(id)) ||
        !Number.isFinite(Number(pricePerNight)) ||
        Number(pricePerNight) <= 0 ||
        !Number.isFinite(Number(roomsLeft)) ||
        Number(roomsLeft) < 0
    ) {
        return res.status(400).json({ message: "Invalid room details" });
    }

    if (rooms.some(room => room.id === Number(id))) {
        return res.status(409).json({ message: "Room ID already exists" });
    }

    const newRoom = {
        id: Number(id),
        name,
        type,
        view,
        pricePerNight: Number(pricePerNight),
        roomsLeft: Number(roomsLeft)
    };

    rooms.push(newRoom);

    res.status(201).json({
        message: "Room added successfully",
        room: newRoom
    });
});

app.put("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);
    const room = rooms.find(r => r.id === id);

    if (!room) {
        return res.status(404).json({ message: "Room not found" });
    }

    const { id: ignoredId, ...updates } = req.body;

    if (
        updates.pricePerNight !== undefined &&
        (!Number.isFinite(Number(updates.pricePerNight)) ||
         Number(updates.pricePerNight) <= 0)
    ) {
        return res.status(400).json({ message: "Invalid price" });
    }

    if (
        updates.roomsLeft !== undefined &&
        (!Number.isFinite(Number(updates.roomsLeft)) ||
         Number(updates.roomsLeft) < 0)
    ) {
        return res.status(400).json({ message: "Invalid roomsLeft" });
    }

    if (updates.pricePerNight !== undefined) {
        updates.pricePerNight = Number(updates.pricePerNight);
    }

    if (updates.roomsLeft !== undefined) {
        updates.roomsLeft = Number(updates.roomsLeft);
    }

    Object.assign(room, updates);

    res.status(200).json({
        message: "Room updated successfully",
        room
    });
});

app.delete("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = rooms.findIndex(r => r.id === id);

    if (index === -1) {
        return res.status(404).json({ message: "Room not found" });
    }

    const deletedRoom = rooms.splice(index, 1)[0];

    res.status(200).json({
        message: "Room deleted successfully",
        room: deletedRoom
    });
});

app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ message: "Invalid JSON format" });
    }

    console.error(err);
    res.status(500).json({ message: "Internal Server Error" });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
