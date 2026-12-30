import { BloxdCodeTools } from './BloxdCodeTools'

// Example code for how to use BloxdCodeTools
// Just drop-in BloxdCodeTools.ts into your coding project and the library is ready-for-use off the bat

api.sendMessage(api.myId, // Sending a message
    BloxdCodeTools.parseFormattedText("/{c:'orange'}Hello from/{c:'aqua'}BloxdCodeTools")
)
BloxdCodeTools.createFloatingText(0,0,0,{ // Creating a floating text entity
    backgroundColor:"rgb(0,0,0)",
    content:["Floating Text Entity"],
    subtitle:["By BloxdCodeTools"]
})
