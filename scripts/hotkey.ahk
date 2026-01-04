#Requires AutoHotkey v2.0
#SingleInstance Force

; Configuration
global UDP_PORT := 9131
global ADDR := "127.0.0.1"
global keyDownTime := 0
global PTT_THRESHOLD := 400

; Initialize Winsock
struct_WSADATA := Buffer(512)
if DllCall("ws2_32\WSAStartup", "UShort", 0x0202, "Ptr", struct_WSADATA) {
    MsgBox "WSAStartup failed"
    ExitApp
}

; Create Socket
global socket := DllCall("ws2_32\socket", "Int", 2, "Int", 2, "Int", 17, "Ptr") ; AF_INET, SOCK_DGRAM, IPPROTO_UDP
if (socket = -1) {
    MsgBox "Socket creation failed"
    ExitApp
}

; Prepare sockaddr_in structure
global sockaddr := Buffer(16, 0)
NumPut("Short", 2, sockaddr, 0) ; sin_family = AF_INET
NumPut("UShort", DllCall("ws2_32\htons", "UShort", UDP_PORT, "UShort"), sockaddr, 2) ; sin_port
NumPut("UInt", DllCall("ws2_32\inet_addr", "AStr", ADDR, "UInt"), sockaddr, 4) ; sin_addr

SendPulse(message) {
    global socket, sockaddr
    buf := Buffer(StrLen(message))
    StrPut(message, buf, "UTF-8")
    DllCall("ws2_32\sendto", "Ptr", socket, "Ptr", buf, "Int", buf.Size, "Int", 0, "Ptr", sockaddr, "Int", 16)
}

; Block the # key
Hotkey("#", OnKeyDown)
Hotkey("# Up", OnKeyUp)

OnKeyDown(ThisHotkey) {
    global keyDownTime
    if (keyDownTime = 0) {
        keyDownTime := A_TickCount
        SendPulse("down")
    }
}

OnKeyUp(ThisHotkey) {
    global keyDownTime, PTT_THRESHOLD
    duration := A_TickCount - keyDownTime
    if (duration > PTT_THRESHOLD) {
        SendPulse("up-ptt")
    } else {
        SendPulse("up-tap")
    }
    keyDownTime := 0
}

; Clean up on exit
OnExit((*) => DllCall("ws2_32\closesocket", "Ptr", socket))

; Show tooltip on startup
ToolTip("SimpleWhisper Active`nHotkey: #`nPort: " . UDP_PORT, 100, 100)
SetTimer(() => ToolTip(), -3000)
