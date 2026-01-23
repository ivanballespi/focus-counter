import { useState, useEffect } from "react";
function FocusCounter() {
const [sessions, setSessions] = useState(0);
const [max, setMax] = useState(4);
const [duration, setDuration] = useState(10);
const [timeLeft, setTimeLeft] = useState(duration);
const [isRunning, setIsRunning] = useState(false);

useEffect(()=>{
    let timer = 0;
    if (isRunning && timeLeft > 0){ //nomes es crea l'interval si aixo és aixi
        timer = setInterval(()=>{
            setTimeLeft((t)=> t-1); //cada t és el valor actual de timeLeft en aquell moment
        },1000);

    }else if(timeLeft <=0 && isRunning){
        setIsRunning(false);
        setSessions((session) => session + 1); //nomena a cada sessio "session" i en suma una cada vegada que es completi.
        setTimeLeft(duration); //reset per al seguent
    }

    return () => clearInterval(timer)
},[isRunning,timeLeft,duration]); //nomes que una d'aquestes coses canvii s'executa el useEffect, creant un interval i netejant-lo després

const startSession = () => {
    if(duration < max){
        setIsRunning(true);
    }
    
}


}


