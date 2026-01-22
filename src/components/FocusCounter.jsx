import { useState, useEffect } from "react";
function FocusCounter() {
const [sessions, setSessions] = useState(0);
const [max, setMax] = useState(4);
const [duration, setDuration] = useState(10);
const [timeLeft, setTimeLeft] = useState(duration);
const [isRunning, setIsRunning] = useState(false);

useEffect(()=>{
    let timer = 0;
    if (isRunning && timeLeft > 0){
        timer = setInterval(()=>{

        },1000);

    }
}

)}


