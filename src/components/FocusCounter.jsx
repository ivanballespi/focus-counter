import { useState, useEffect } from "react";
import "./FocusCounter.css";
function FocusCounter() {
const [sessions, setSessions] = useState(0);
const [max, setMax] = useState(4);
const [duration, setDuration] = useState(60);
const [timeLeft, setTimeLeft] = useState(duration);
const [isRunning, setIsRunning] = useState(false);

useEffect(()=>{
    let timer;
    if (isRunning && timeLeft > 0){ //nomes es crea l'interval si aixo és aixi
        timer = setInterval(()=>{
            setTimeLeft(decreaseTime); 
        },1000);

    }else if(timeLeft <=0 && isRunning){
        setIsRunning(false);
        setSessions(increaseSession); 
        setTimeLeft(duration); //reset per al seguent
    }

    return () => {
        clearInterval(timer);
    };
},[isRunning,timeLeft,duration]); //nomes que una d'aquestes coses canvii s'executa el useEffect, creant un interval i netejant-lo després

function startSession(){
    if(sessions < max){
        setIsRunning(true);
    };
}
function reset(){
    setSessions(0);
    setDuration(0);
    setIsRunning(false)
}

function handleMaxChange(e){
    setMax(Number(e.target.value));
}

function handleDurationChange(event){
    const minutes = Number(event.target.value);
    const seconds = minutes * 60;
    setDuration(seconds);
    setTimeLeft(seconds); //li assignem el nou valor de l'usuari al temps restant perque perque el comptador s'inicialitzi amb el temps que l'usuari ha marcat perque la compta endarrere funcioni 
}

function formatTime(seconds){
    const mins = Math.floor(seconds/60); //convertim els segons en minuts
    const secs = seconds%60;
    return `${mins}:${secs.toString().padStart(2, "0")}` //padStart fa que si hi han 9 segons fiqui 09
}
function decreaseTime(currentTime){
    return currentTime-1;
}

function increaseSession(currentSessions){
    return currentSessions + 1;
}
function stopTimer(){
    setTimeLeft(0);
}

  return (
    <div className="timer-container">
        <h2>Focus Timer</h2>
        <p> Get out the phone and be focused in the present moment, your work or whatever that you're doing</p>

        <label>Max sessions: </label>
        <input type="number" value={max} onChange = {handleMaxChange}/>

        <label> Duration: </label>
        <input type="number" min="1" value={duration/60} onChange={handleDurationChange} />



        <p>Sessions {sessions}</p>
        <p className="time-left">Time Left {formatTime(timeLeft)}</p>

        <button onClick={startSession} disabled = {isRunning || sessions >= max} className="buttons"> Start focus </button>
        <button onClick={reset} className="buttons"> Reset </button>
        <button onClick={stopTimer} className="buttons-stop">Stop</button>
        {sessions === max && <p className="focus-finished"> Focus finished!</p>}
    </div>
  );  
}
export default FocusCounter;




