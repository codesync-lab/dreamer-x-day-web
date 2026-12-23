
"use client";
import React, { useEffect, useState } from 'react';

import {
    Box,
    TextField,
    Button,
    Typography,
    List,
    ListItem,
    ListItemText,
    Avatar,
    Divider,
} from '@mui/material';
import { collection, getDocs } from "firebase/firestore";
import { db } from '@/app/firebase/firebase';

import COLORS from '@/app/helpers/constants';
interface ChatRoom {
    id: number;
    name: string;
    image: string;
}

interface Message {
    sender: string;
    text: string;
}

const chatRooms: ChatRoom[] = [
    { id: 1, name: 'Alice Johnson', image: 'https://i.pravatar.cc/150?img=1' },
    { id: 2, name: 'Bob Smith', image: 'https://i.pravatar.cc/150?img=2' },
    { id: 3, name: 'Charlie Lee', image: 'https://i.pravatar.cc/150?img=3' },
];

const chat: React.FC = () => {
    const [selectedRoom, setSelectedRoom] = useState<ChatRoom>(chatRooms[0]);
    const [messagesByRoom, setMessagesByRoom] = useState<Record<number, Message[]>>({
        1: [],
        2: [],
        3: [],
    });
    const [input, setInput] = useState('');

    const handleSend = () => {
        if (input.trim()) {
            const updatedMessages = [...(messagesByRoom[selectedRoom.id] || []), { sender: 'You', text: input }];
            setMessagesByRoom({ ...messagesByRoom, [selectedRoom.id]: updatedMessages });
            setInput('');

            setTimeout(() => {
                setMessagesByRoom((prev) => ({
                    ...prev,
                    [selectedRoom.id]: [...prev[selectedRoom.id], { sender: 'Bot', text: 'Thank you for your message!' }],
                }));
            }, 1000);
        }
    };

 const fetchDocuments = async () => {
    const querySnapshot = await getDocs(collection(db, "CustomerSupport"));
    const docs = querySnapshot.docs.map(doc => ({ id: doc.id,...doc.data() }));
   console.log("Documents:", JSON.stringify(docs, null, 2));
 
  };

 useEffect(() => {
  fetchDocuments();
}, []); 
    
 

    return (
        
        <>
        
        <Box
            display="flex"
            height="90vh"
            bgcolor="#F4F6F8"
            fontFamily="Roboto, sans-serif"
            sx={{ width: '90%', justifyContent: "center", alignItems: "center", borderRadius: "20px", border: '1px solid', borderColor: COLORS.lightGrey }}
            overflow="hidden">
            {/* Sidebar */}
            <Box
                width="26%"
                bgcolor="#FFFFFF"
                height="90vh"
                p={2}
                sx={{
                    boxShadow: '2px 0 8px rgba(0, 0, 0, 0.05)',
                    borderRight: `1px solid ${COLORS.lightGrey}`, // Only right border
                }}
            >
                <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ fontWeight: 'bold', color: '#607D8B' }}
                >
                    Conversations
                </Typography>
                <Divider sx={{ mb: 2 }} />
              
                <List>
  {chatRooms.map((room, index) => (
    <React.Fragment key={room.id}>
      <ListItem
        alignItems="flex-start"
        disableGutters
        sx={{
          px: 1.5,
          py: 1,
          borderRadius: 2,
          mb: 1,
          bgcolor:  'transparent',
          cursor: 'pointer',
          '&:hover': {
            bgcolor: COLORS.orange,
          },
        }}
        onClick={() => setSelectedRoom(room)}
      >
        <Box display="flex" alignItems="center" width="100%">
          <Avatar src={room.image} sx={{ mr: 2 }} />
          <ListItemText
            primary={room.name}
     
          />
        </Box>
      </ListItem>

      {/* Add divider after each item except the last one */}
      {index < chatRooms.length - 1 && (
        <Divider variant="fullWidth" component="li" sx={{ mb: 1 }} />
      )}
    </React.Fragment>
  ))}
</List>

            </Box>

            {/* Chat Area */}
            <Box display="flex" flexDirection="column" flex={1} p={3}>

                <Box sx={{ height: "80vh", padding: "5px" }}>
                    <List>
                        {(messagesByRoom[selectedRoom.id] || []).map((message, index) => (
                            <ListItem
                                key={index}
                                sx={{
                                    justifyContent: message.sender === 'You' ? 'flex-end' : 'flex-start',
                                }}
                            >
                                <Box
                                    sx={{
                                        bgcolor: message.sender === 'You' ? '#E8F5E9' : '#EDE7F6',
                                        color: '#212121',
                                        borderRadius: 2,
                                        p: 1.5,
                                        maxWidth: '70%',
                                        fontSize: '0.95rem',
                                    }}
                                >
                                    {message.text}
                                </Box>
                            </ListItem>
                        ))}
                    </List>
                </Box>

                <Box display="flex" gap={2} alignItems="center">
                    {/* TextField at the end */}
                    <TextField
                        fullWidth
                        size="medium"
                        variant="outlined"
                        placeholder="Type your message..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                backgroundColor: '#FAFAFA',
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'transparent',
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'transparent',
                                },
                                '& input': {
                                    outline: 'none', // ✅ This removes the orange glow
                                    boxShadow: 'none', // ✅ Removes any box shadow on focus
                                },
                            },
                            '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'transparent',
                            },
                        }}
                    />


                    <Button
                        variant="contained"
                        onClick={handleSend}
                        sx={{
                            bgcolor: '#FF5722',
                            '&:hover': { bgcolor: '#E64A19' },
                            borderRadius: 3,
                            px: 4,
                            fontWeight: 'bold',
                        }}
                    >
                        Send
                    </Button>
                </Box>
            </Box>

        </Box>
        </>
    );
};

export default chat;
