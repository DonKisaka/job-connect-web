interface Chat {
  name: string;
  message: string;
  time: string;
  unread?: number;
  image: string;
  online?: boolean;
  active?: boolean;
}

export const chats: Chat[] = [
  {
    name: "Sarah Johnson",
    message: "Lucky you! I'll have a slightly longer...",
    time: "10:38 AM",
    image: "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
    online: true,
    active: true
  },
  {
    name: "Marketing Team",
    message: "Emily: The campaign results are in!",
    time: "9:15 AM",
    unread: 3,
    image: "https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
    online: false
  },
  {
    name: "Alex Chen",
    message: "Thanks for the update! See you tomorrow",
    time: "Yesterday",
    image: "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
    online: true
  },
  {
    name: "Product Design",
    message: "Mike: Just shared the new mockups",
    time: "Yesterday",
    unread: 1,
    image: "https://images.pexels.com/photos/3184398/pexels-photo-3184398.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
    online: false
  },
  {
    name: "Jessica Williams",
    message: "Perfect! Talk to you later",
    time: "Tuesday",
    image: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
    online: false
  },
  {
    name: "Dev Team",
    message: "John: PR is ready for review",
    time: "Monday",
    unread: 7,
    image: "https://images.pexels.com/photos/3184433/pexels-photo-3184433.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
    online: true
  },
  {
    name: "David Miller",
    message: "Great job on the presentation!",
    time: "Monday",
    image: "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
    online: false
  },
  {
    name: "Client Relations",
    message: "Anna: Meeting scheduled for Friday",
    time: "Sunday",
    image: "https://images.pexels.com/photos/3184611/pexels-photo-3184611.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
    online: false
  }
];
