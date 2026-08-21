import React, { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Html5Qrcode } from "html5-qrcode";
import "./App.css";

// ======================================================
// API CONFIG
// ======================================================

const API =
    import.meta.env.VITE_API_URL ||
    "https://192.168.0.102:5000";

// ======================================================
// API HELPER
// ======================================================

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("mic_token");

    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    try {
        const response = await fetch(
            `${API}${endpoint}`,
            {
                ...options,
                headers
            }
        );

        const contentType =
            response.headers.get("content-type") || "";

        let data;

        if (
            contentType.includes(
                "application/json"
            )
        ) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        if (!response.ok) {
            throw new Error(
                typeof data === "string"
                    ? data
                    : data.message ||
                      "Request failed."
            );
        }

        return data;

    } catch (error) {

        console.error(
            "API Error:",
            error
        );

        if (
            error.message ===
                "Failed to fetch" ||
            error.name === "TypeError"
        ) {
            throw new Error(
                "Failed to fetch. Make sure the HTTPS backend is running and the certificate is trusted."
            );
        }

        throw error;
    }
}

// ======================================================
// APP
// ======================================================

export default function App() {

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem(
                    "mic_user"
                )
            );
        } catch {
            return null;
        }
    });

    const [page, setPage] =
        useState("home");

    function handleLogin(
        userData,
        token
    ) {

        localStorage.setItem(
            "mic_token",
            token
        );

        localStorage.setItem(
            "mic_user",
            JSON.stringify(userData)
        );

        setUser(userData);

        if (
            userData.role ===
            "organizer"
        ) {
            setPage("organizer");
        } else {
            setPage("attendee");
        }
    }

    function logout() {

        localStorage.removeItem(
            "mic_token"
        );

        localStorage.removeItem(
            "mic_user"
        );

        setUser(null);
        setPage("home");
    }

    if (!user) {
        return (
            <LoginPage
                onLogin={handleLogin}
            />
        );
    }

    return (
        <div className="app">

            <header className="navbar">

                <div className="brand">
                    MIC Event Check-in
                </div>

                <div className="nav-right">

                    <span>
                        Welcome,{" "}
                        <b>
                            {user.name}
                        </b>
                    </span>

                    <button
                        onClick={logout}
                        className="logout-btn"
                    >
                        Logout
                    </button>

                </div>

            </header>

            {user.role ===
            "organizer" ? (
                <OrganizerDashboard />
            ) : (
                <AttendeeDashboard />
            )}

        </div>
    );
}

// ======================================================
// LOGIN
// ======================================================

function LoginPage({
    onLogin
}) {

    const [mode, setMode] =
        useState("login");

    const [name, setName] =
        useState("");

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [role, setRole] =
        useState("attendee");

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    async function submit(e) {

        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {

            const endpoint =
                mode === "login"
                    ? "/api/auth/login"
                    : "/api/auth/register";

            const body =
                mode === "login"
                    ? {
                          email,
                          password
                      }
                    : {
                          name,
                          email,
                          password,
                          role
                      };

            const data =
                await apiRequest(
                    endpoint,
                    {
                        method: "POST",
                        body: JSON.stringify(
                            body
                        )
                    }
                );

            if (
                mode ===
                "register"
            ) {
                setSuccess(
                    "Account created successfully! Logging you in..."
                );
            }

            onLogin(
                data.user,
                data.token
            );

        } catch (err) {

            setError(
                err.message ||
                "Something went wrong."
            );

        } finally {

            setLoading(false);
        }
    }

    return (
        <div className="auth-page">

            <div className="auth-card">

                <h1>
                    MIC Event Check-in
                </h1>

                <p className="subtitle">
                    {mode ===
                    "login"
                        ? "Login to continue"
                        : "Create your account"}
                </p>

                {error && (
                    <div className="error">
                        ❌ {error}
                    </div>
                )}

                {success && (
                    <div className="success">
                        ✅ {success}
                    </div>
                )}

                <form
                    onSubmit={submit}
                >

                    {mode ===
                        "register" && (
                        <>
                            <label>
                                Name
                            </label>

                            <input
                                type="text"
                                value={
                                    name
                                }
                                onChange={(
                                    e
                                ) =>
                                    setName(
                                        e
                                            .target
                                            .value
                                    )
                                }
                                required
                            />
                        </>
                    )}

                    <label>
                        Email
                    </label>

                    <input
                        type="email"
                        value={email}
                        onChange={(
                            e
                        ) =>
                            setEmail(
                                e.target
                                    .value
                            )
                        }
                        placeholder="you@example.com"
                        required
                    />

                    <label>
                        Password
                    </label>

                    <input
                        type="password"
                        value={
                            password
                        }
                        onChange={(
                            e
                        ) =>
                            setPassword(
                                e.target
                                    .value
                            )
                        }
                        required
                    />

                    {mode ===
                        "register" && (
                        <>
                            <label>
                                Role
                            </label>

                            <select
                                value={
                                    role
                                }
                                onChange={(
                                    e
                                ) =>
                                    setRole(
                                        e
                                            .target
                                            .value
                                    )
                                }
                            >
                                <option value="attendee">
                                    Attendee
                                </option>

                                <option value="organizer">
                                    Organizer
                                </option>
                            </select>
                        </>
                    )}

                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={
                            loading
                        }
                    >
                        {loading
                            ? "Please wait..."
                            : mode ===
                              "login"
                            ? "Login"
                            : "Create Account"}
                    </button>

                </form>

                <button
                    className="switch-btn"
                    onClick={() => {

                        setMode(
                            mode ===
                            "login"
                                ? "register"
                                : "login"
                        );

                        setError("");
                        setSuccess("");
                    }}
                >
                    {mode ===
                    "login"
                        ? "Create a new account"
                        : "Already have an account? Login"}
                </button>

            </div>

        </div>
    );
}

// ======================================================
// ORGANIZER DASHBOARD
// ======================================================

function OrganizerDashboard() {

    const [events, setEvents] =
        useState([]);

    const [name, setName] =
        useState("");

    const [date, setDate] =
        useState("");

    const [venue, setVenue] =
        useState("");

    const [capacity, setCapacity] =
        useState("");

    const [search, setSearch] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    const [selectedEvent, setSelectedEvent] =
        useState(null);

    const [showScanner, setShowScanner] =
        useState(false);

    const [checkinMessage, setCheckinMessage] =
        useState("");

    async function loadEvents() {

        try {

            const data =
                await apiRequest(
                    "/api/events"
                );

            setEvents(data);

        } catch (err) {

            setError(
                err.message
            );
        }
    }

    useEffect(() => {

        loadEvents();

        const interval =
            setInterval(
                loadEvents,
                5000
            );

        return () =>
            clearInterval(
                interval
            );

    }, []);

    async function createEvent(e) {

        e.preventDefault();

        setMessage("");
        setError("");

        try {

            const data =
                await apiRequest(
                    "/api/events",
                    {
                        method: "POST",
                        body: JSON.stringify({
                            name,
                            date,
                            venue,
                            capacity
                        })
                    }
                );

            setMessage(
                `Event "${data.event.name}" created successfully.`
            );

            setName("");
            setDate("");
            setVenue("");
            setCapacity("");

            await loadEvents();

        } catch (err) {

            setError(
                err.message
            );
        }
    }

    async function exportEvent(
        eventId
    ) {

        try {

            const token =
                localStorage.getItem(
                    "mic_token"
                );

            const response =
                await fetch(
                    `${API}/api/events/${eventId}/export`,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                );

            if (!response.ok) {
                throw new Error(
                    "Export failed."
                );
            }

            const blob =
                await response.blob();

            const url =
                window.URL.createObjectURL(
                    blob
                );

            const a =
                document.createElement(
                    "a"
                );

            a.href = url;

            a.download =
                "event_attendees.csv";

            document.body.appendChild(
                a
            );

            a.click();

            a.remove();

            window.URL.revokeObjectURL(
                url
            );

        } catch (err) {

            setError(
                err.message
            );
        }
    }

    const filteredEvents =
        events.filter(
            (event) =>
                `${event.name} ${event.venue} ${event.eventCode}`
                    .toLowerCase()
                    .includes(
                        search.toLowerCase()
                    )
        );

    return (
        <main className="dashboard">

            <h2>
                Organizer Dashboard
            </h2>

            {message && (
                <div className="success">
                    ✅ {message}
                </div>
            )}

            {error && (
                <div className="error">
                    ❌ {error}
                </div>
            )}

            <section className="card">

                <h3>
                    Create Event
                </h3>

                <form
                    onSubmit={
                        createEvent
                    }
                    className="event-form"
                >

                    <input
                        placeholder="Event Name"
                        value={name}
                        onChange={(
                            e
                        ) =>
                            setName(
                                e.target
                                    .value
                            )
                        }
                        required
                    />

                    <input
                        type="date"
                        value={date}
                        onChange={(
                            e
                        ) =>
                            setDate(
                                e.target
                                    .value
                            )
                        }
                        required
                    />

                    <input
                        placeholder="Venue"
                        value={venue}
                        onChange={(
                            e
                        ) =>
                            setVenue(
                                e.target
                                    .value
                            )
                        }
                    />

                    <input
                        type="number"
                        min="1"
                        placeholder="Capacity"
                        value={
                            capacity
                        }
                        onChange={(
                            e
                        ) =>
                            setCapacity(
                                e.target
                                    .value
                            )
                        }
                        required
                    />

                    <button
                        type="submit"
                        className="primary-btn"
                    >
                        Create Event
                    </button>

                </form>

            </section>

            <section className="card wide-card">

                <div className="section-header">

                    <h3>
                        Events
                    </h3>

                    <input
                        className="search"
                        placeholder="🔍 Search events..."
                        value={
                            search
                        }
                        onChange={(
                            e
                        ) =>
                            setSearch(
                                e.target
                                    .value
                            )
                        }
                    />

                </div>

                {filteredEvents.length ===
                0 ? (
                    <p>
                        No events found.
                    </p>
                ) : (
                    <div className="event-grid">

                        {filteredEvents.map(
                            (event) => (

                                <div
                                    className="event-card"
                                    key={
                                        event.id
                                    }
                                >

                                    <h3>
                                        {
                                            event.name
                                        }
                                    </h3>

                                    <p>
                                        📅{" "}
                                        {
                                            event.date
                                        }
                                    </p>

                                    <p>
                                        📍{" "}
                                        {event.venue ||
                                            "Venue not specified"}
                                    </p>

                                    <p>
                                        🎟️ Code:{" "}
                                        <b>
                                            {
                                                event.eventCode
                                            }
                                        </b>
                                    </p>

                                    <p>
                                        👥 Registered:{" "}
                                        <b>
                                            {
                                                event.registeredCount
                                            }
                                        </b>
                                        {" / "}
                                        {
                                            event.capacity
                                        }
                                    </p>

                                    <p>
                                        ✅ Checked in:{" "}
                                        <b>
                                            {
                                                event.checkedInCount
                                            }
                                        </b>
                                    </p>

                                    <p>
                                        🪑 Spots left:{" "}
                                        <b>
                                            {
                                                event.spotsLeft
                                            }
                                        </b>
                                    </p>

                                    <div className="button-row">

                                        <button
                                            onClick={() => {

                                                setSelectedEvent(
                                                    event
                                                );

                                                setCheckinMessage(
                                                    ""
                                                );

                                                setShowScanner(
                                                    true
                                                );
                                            }}
                                            className="primary-btn"
                                        >
                                            📷 Scan QR
                                        </button>

                                        <button
                                            onClick={() =>
                                                exportEvent(
                                                    event.id
                                                )
                                            }
                                            className="secondary-btn"
                                        >
                                            📄 Export CSV
                                        </button>

                                    </div>

                                </div>
                            )
                        )}

                    </div>
                )}

            </section>

            {showScanner && (
                <ScannerModal
                    event={
                        selectedEvent
                    }
                    onClose={() => {

                        setShowScanner(
                            false
                        );

                        setSelectedEvent(
                            null
                        );
                    }}
                    onSuccess={(
                        msg
                    ) => {

                        setCheckinMessage(
                            msg
                        );

                        loadEvents();
                    }}
                />
            )}

            {checkinMessage && (
                <div className="success">
                    {checkinMessage}
                </div>
            )}

        </main>
    );
}

// ======================================================
// QR SCANNER
// ======================================================

function ScannerModal({
    event,
    onClose,
    onSuccess
}) {

    const scannerRef =
        useRef(null);

    const processingRef =
        useRef(false);

    const mountedRef =
        useRef(true);

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    const [cameraReady, setCameraReady] =
        useState(false);

    useEffect(() => {

        mountedRef.current =
            true;

        let scanner = null;

        async function startScanner() {

            try {

                setError("");
                setMessage("");

                // ------------------------------------------
                // HTTPS / SECURE CONTEXT CHECK
                // ------------------------------------------

                if (
                    !window.isSecureContext
                ) {

                    throw new Error(
                        "This page is not being treated as HTTPS. Open the frontend using https://192.168.0.102:5173"
                    );
                }

                // ------------------------------------------
                // CAMERA SUPPORT CHECK
                // ------------------------------------------

                if (
                    !navigator.mediaDevices ||
                    !navigator.mediaDevices.getUserMedia
                ) {

                    throw new Error(
                        "Camera access is not available in this browser."
                    );
                }

                // ------------------------------------------
                // EXPLICITLY REQUEST CAMERA PERMISSION
                // ------------------------------------------

                const stream =
                    await navigator.mediaDevices.getUserMedia(
                        {
                            video: {
                                facingMode: {
                                    ideal:
                                        "environment"
                                }
                            },
                            audio: false
                        }
                    );

                // We only requested permission.
                // html5-qrcode will open its own camera.
                stream
                    .getTracks()
                    .forEach(
                        (track) =>
                            track.stop()
                    );

                if (
                    !mountedRef.current
                ) {
                    return;
                }

                // ------------------------------------------
                // CREATE SCANNER
                // ------------------------------------------

                scanner =
                    new Html5Qrcode(
                        "qr-reader"
                    );

                scannerRef.current =
                    scanner;

                // ------------------------------------------
                // START SCANNER
                // ------------------------------------------

                await scanner.start(
                    {
                        facingMode:
                            "environment"
                    },
                    {
                        fps: 15,

                        qrbox: {
                            width: 260,
                            height: 260
                        },

                        aspectRatio: 1
                    },

                    async (
                        decodedText
                    ) => {

                        if (
                            processingRef.current
                        ) {
                            return;
                        }

                        processingRef.current =
                            true;

                        setMessage(
                            "🔍 QR detected. Checking in..."
                        );

                        try {

                            const data =
                                await apiRequest(
                                    "/api/checkin",
                                    {
                                        method:
                                            "POST",

                                        body:
                                            JSON.stringify(
                                                {
                                                    qrToken:
                                                        decodedText,

                                                    source:
                                                        "online"
                                                }
                                            )
                                    }
                                );

                            const attendeeName =
                                data
                                    ?.checkIn
                                    ?.attendeeName ||
                                "Attendee";

                            const successMessage =
                                `✅ ${data.message} — ${attendeeName}`;

                            setMessage(
                                successMessage
                            );

                            onSuccess(
                                successMessage
                            );

                            // Stop scanner
                            try {
                                await scanner.stop();
                            } catch {}

                            try {
                                scanner.clear();
                            } catch {}

                        } catch (err) {

                            setError(
                                err.message
                            );

                            processingRef.current =
                                false;
                        }
                    },

                    // QR scan errors are normal
                    () => {}
                );

                if (
                    mountedRef.current
                ) {

                    setCameraReady(
                        true
                    );
                }

            } catch (err) {

                console.error(
                    "CAMERA / SCANNER ERROR:",
                    err
                );

                if (
                    !mountedRef.current
                ) {
                    return;
                }

                setError(
                    err.message ||
                    "Could not access the camera. Make sure this page is opened using HTTPS and camera permission is allowed."
                );
            }
        }

        startScanner();

        // ------------------------------------------
        // CLEANUP
        // ------------------------------------------

        return () => {

            mountedRef.current =
                false;

            const activeScanner =
                scannerRef.current;

            if (
                activeScanner
            ) {

                activeScanner
                    .stop()
                    .catch(
                        () => {}
                    )
                    .finally(() => {

                        try {
                            activeScanner.clear();
                        } catch {}

                    });
            }

            scannerRef.current =
                null;
        };

    }, []);

    async function closeScanner() {

        const scanner =
            scannerRef.current;

        if (scanner) {

            try {
                await scanner.stop();
            } catch {}

            try {
                scanner.clear();
            } catch {}
        }

        scannerRef.current =
            null;

        onClose();
    }

    return (
        <div className="modal-overlay">

            <div className="scanner-modal">

                <h2>
                    📷 Scan Attendee QR
                </h2>

                <p className="scanner-event">
                    Event:{" "}
                    <b>
                        {event?.name}
                    </b>
                </p>

                {!cameraReady &&
                    !error && (
                        <div className="camera-loading">
                            📷 Starting camera...
                        </div>
                    )}

                <div
                    id="qr-reader"
                    className="qr-reader-container"
                />

                {cameraReady && (
                    <div className="scanner-status">
                        🟢 Camera ready
                        <br />
                        Point the camera at
                        the attendee QR code.
                    </div>
                )}

                {message && (
                    <div className="success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="error scanner-error">
                        ❌ {error}
                    </div>
                )}

                <button
                    className="secondary-btn close-scanner-btn"
                    onClick={
                        closeScanner
                    }
                >
                    ✕ Close Scanner
                </button>

            </div>

        </div>
    );
}

// ======================================================
// ATTENDEE DASHBOARD
// ======================================================

function AttendeeDashboard() {

    const [events, setEvents] =
        useState([]);

    const [registrations, setRegistrations] =
        useState([]);

    const [search, setSearch] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    async function loadEvents() {

        try {

            const data =
                await apiRequest(
                    "/api/events/available"
                );

            setEvents(data);

        } catch (err) {

            setError(
                err.message
            );
        }
    }

    async function loadRegistrations() {

        try {

            const data =
                await apiRequest(
                    "/api/my-registrations"
                );

            setRegistrations(
                data
            );

        } catch (err) {

            setError(
                err.message
            );
        }
    }

    useEffect(() => {

        loadEvents();
        loadRegistrations();

    }, []);

    async function register(
        eventId
    ) {

        setMessage("");
        setError("");

        try {

            const data =
                await apiRequest(
                    `/api/events/${eventId}/register`,
                    {
                        method: "POST"
                    }
                );

            setMessage(
                data.message
            );

            await loadEvents();
            await loadRegistrations();

        } catch (err) {

            setError(
                err.message
            );
        }
    }

    async function refreshQR(
        registrationId
    ) {

        setError("");

        try {

            const data =
                await apiRequest(
                    `/api/registrations/${registrationId}/refresh-qr`,
                    {
                        method: "POST"
                    }
                );

            setRegistrations(
                (current) =>
                    current.map(
                        (
                            registration
                        ) =>
                            registration.id ===
                            registrationId
                                ? {
                                      ...registration,
                                      qrToken:
                                          data.qrToken,
                                      qrExpiresAt:
                                          data.qrExpiresAt
                                  }
                                : registration
                    )
            );

        } catch (err) {

            setError(
                err.message
            );
        }
    }

    const filteredEvents =
        events.filter(
            (event) =>
                `${event.name} ${event.venue} ${event.eventCode}`
                    .toLowerCase()
                    .includes(
                        search.toLowerCase()
                    )
        );

    return (
        <main className="dashboard">

            <h2>
                Attendee Dashboard
            </h2>

            {message && (
                <div className="success">
                    ✅ {message}
                </div>
            )}

            {error && (
                <div className="error">
                    ❌ {error}
                </div>
            )}

            <section className="card wide-card">

                <div className="section-header">

                    <h3>
                        Available Events
                    </h3>

                    <input
                        className="search"
                        placeholder="🔍 Search events..."
                        value={
                            search
                        }
                        onChange={(
                            e
                        ) =>
                            setSearch(
                                e.target
                                    .value
                            )
                        }
                    />

                </div>

                {filteredEvents.length ===
                0 ? (
                    <p>
                        No events found.
                    </p>
                ) : (
                    <div className="event-grid">

                        {filteredEvents.map(
                            (event) => (

                                <div
                                    className="event-card"
                                    key={
                                        event.id
                                    }
                                >

                                    <h3>
                                        {
                                            event.name
                                        }
                                    </h3>

                                    <p>
                                        📅{" "}
                                        {
                                            event.date
                                        }
                                    </p>

                                    <p>
                                        📍{" "}
                                        {event.venue ||
                                            "Venue not specified"}
                                    </p>

                                    <p>
                                        🎟️ Code:{" "}
                                        <b>
                                            {
                                                event.eventCode
                                            }
                                        </b>
                                    </p>

                                    <p>
                                        🪑 Spots left:{" "}
                                        <b>
                                            {
                                                event.spotsLeft
                                            }
                                        </b>
                                    </p>

                                    <button
                                        className="primary-btn"
                                        disabled={
                                            event.spotsLeft <=
                                            0
                                        }
                                        onClick={() =>
                                            register(
                                                event.id
                                            )
                                        }
                                    >
                                        {event.spotsLeft <=
                                        0
                                            ? "Event Full"
                                            : "Register"}
                                    </button>

                                </div>
                            )
                        )}

                    </div>
                )}

            </section>

            <section className="card wide-card">

                <h3>
                    My Registrations
                </h3>

                {registrations.length ===
                0 ? (
                    <p>
                        You haven't registered
                        for any events yet.
                    </p>
                ) : (
                    <div className="registration-grid">

                        {registrations.map(
                            (
                                registration
                            ) => (

                                <RegistrationCard
                                    key={
                                        registration.id
                                    }
                                    registration={
                                        registration
                                    }
                                    onRefresh={() =>
                                        refreshQR(
                                            registration.id
                                        )
                                    }
                                />

                            )
                        )}

                    </div>
                )}

            </section>

        </main>
    );
}

// ======================================================
// REGISTRATION CARD
// ======================================================

function RegistrationCard({
    registration,
    onRefresh
}) {

    const checkedIn =
        Number(
            registration.checkedIn
        ) === 1;

    return (
        <div className="registration-card">

            <h3>
                {
                    registration.eventName
                }
            </h3>

            <p>
                📅{" "}
                {registration.date}
            </p>

            <p>
                📍{" "}
                {registration.venue}
            </p>

            <p>
                Status:{" "}

                {checkedIn ? (
                    <b className="checked">
                        ✅ Checked In
                    </b>
                ) : (
                    <b className="not-checked">
                        ⏳ Not Checked In
                    </b>
                )}
            </p>

            <div className="qr-container">

                <QRCodeCanvas
                    value={
                        registration.qrToken
                    }
                    size={250}
                    level="H"
                    includeMargin={
                        true
                    }
                />

            </div>

            <p className="qr-note">
                This QR code is unique to
                your registration.
            </p>

            {!checkedIn && (
                <button
                    className="secondary-btn"
                    onClick={
                        onRefresh
                    }
                >
                    🔄 Refresh QR
                </button>
            )}

        </div>
    );
}