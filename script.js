'use strict';


//250
/managing workout data : create clasess./
class workout{
    date=new Date();
    id= (Date.now() + '').slice(-10)

    constructor(coords,distance,duration){
        // this.date=date;
        // this.id=id;
        this.coords=coords;    //lat lng
        this.distance=distance;   //in km
        this.duration=duration;   //in min


    }
    _setDescription(){
        // prettier-ignore
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    this.description = `${this.type[0].toUpperCase()}${this.type.slice(1)} on ${
      months[this.date.getMonth()]
    } ${this.date.getDate()}`;

    }


}

class Running extends workout{
    type='running';
    constructor(coords,distance,duration, cadence){
        super(coords,distance,duration);
        this.cadence=cadence;
        this.calcPace();
        this._setDescription();

    }
    calcPace(){
        //min/km
        this.pace=this.duration/this.distance;
        return this.pace;
    }

}
class Cycling extends workout{
        type='cycling';
        constructor(coords,distance,duration, elevationGain){
        super(coords,distance,duration);
        this.elevationGain=elevationGain;
        this.calcSpeed();
        this._setDescription();



        }
        calcSpeed(){
        //km/hr
        this.speed=this.distance/(this.duration/60);
        return this.speed;
    }

}

//only for experiment
// const run1=new Running([39,-12],5.2,24,178);
// const cycle1=new Cycling([39,-12],27,95,528);
// console.log(run1);
// console.log(cycle1);


const form = document.querySelector('.form');
const containerWorkouts = document.querySelector('.workouts');
const inputType = document.querySelector('.form__input--type');
const inputDistance = document.querySelector('.form__input--distance');
const inputDuration = document.querySelector('.form__input--duration');
const inputCadence = document.querySelector('.form__input--cadence');
const inputElevation = document.querySelector('.form__input--elevation');
const resetBtn=document.querySelector('.reset--button');







/////////////////////////////////////////////////////////////////////////////////////
//APLICATION ARCHITECTURE

/refectoring the code /
//check the img for mapty archietecture
 //1. make class for all function called app
class App{
    #map;
    #mapEvent;
    #mapZoomLevel=13;
    #workouts=[];
    constructor(){
                // /247/
                /if you working with eveentlistner in class you need to bind this keyword all the time otherwise you will not access the private method or property/
//get users position
        this._getPosition();


        // //get data form local storage
       this._getLocalStorage();
        // this._getLocalStorage();

   /randering workout input form when user click on map/;
//------------display the map marker------- //
        form.addEventListener('submit', this._newWorkout.bind(this));  //bind it bcoz if not then it can not access the private property

 //----------changing the input firld placeholder for cycling and running
         inputType.addEventListener('change', this._toggleElevationField)
         //////
    containerWorkouts.addEventListener('click', this._moveToPopup.bind(this));
///reset the workouts
        resetBtn.addEventListener('click',this.resetButtonFUn.bind(this));

    }
    _getPosition(){
        if(navigator.geolocation)
            //bind the this bcoz in regular call funtion this in undefined to fix it we bind it
            navigator.geolocation.getCurrentPosition(this._loadMap.bind(this),function () {
        alert('some');
          })
        }

    _loadMap(position){
 /using geolocation API/
// 244
///---------in this learn how geolocation work in js ---------//


//if geolocation is exists
// if(navigator.geolocation)
//1st parameter is sucesss and second one is error one
//if i dont allow to browser to get geolocation then it show the second one fun() called errror
// navigator.geolocation.getCurrentPosition(function(position){
    // console.log(position);
    //loading and center the map in this position
    const {latitude}=position.coords;
    const {longitude}=position.coords;


    //1. copy the google3 map link and put the var in this link insteed of real longitute and latitude
    //this link take you to your current location of map
    console.log(`https://www.google.com/maps/@${latitude},${longitude},`);
    const coords=[latitude,longitude];
    //L is name sapce like intl (internation localization)
    //13 is zoom in number;
 /Displaying The Map Using Leaflet Library/
//245
//-------third party script or lib to load and display map using leaflet---------/

     this.#map = L.map('map').setView(coords, this.#mapZoomLevel);

            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                }).addTo(this.#map);


   /displaying the form after click on map /
        this.#map.on('click',this._showForm.bind(this))
              
 this.#workouts.forEach(work=>{
      this.randerWorkoutMarker(work);
    })
    


    };

    _showForm(mapE){
//to userstand the method nd events go to leaflet docs and change and read according to you 
//wherever w click on map display the form
//246

 //on method not come form js it is from leaflet library

                    this.#mapEvent=mapE;
                    // console.log(map);
                  form.classList.remove('hidden');
                  inputDistance.focus();

               
    }
    _hideForm(){
        //empty input
    inputDistance.value=inputCadence.value=inputDuration.value=inputElevation.value = '';
    form.style.display='none';
    form.classList.add('hidden');
    //display the form in grid after 1 sec
    setTimeout(()=> (form.style.display='grid'),1000)

    }

    _toggleElevationField(){
            //selecting parent el  form row
    inputElevation.closest('.form__row').classList.toggle('form__row--hidden');
    inputCadence.closest('.form__row').classList.toggle('form__row--hidden');

    }

    _newWorkout(e){
        const validInput=(...inputs)=>inputs.every(inp=>Number.isFinite(inp));
        const allPositive=(...inputs)=>inputs.every(inp=>inp>0);
         e.preventDefault();

         //1. Get the data from the form
         const type=inputType.value;
         const distance=+inputDistance.value;
         const duration=+inputDuration.value;
        const {lat,lng}=this.#mapEvent.latlng;
        let workout;



         //if workout is running , create running obejct
         if(type==='running'){
            const cadence=+inputCadence.value;

         //2. checkc if data is valid
        if(
            // !Number.isFinite(distance) 
            // || !Number.isFinite(duration)
            // || !Number.isFinite(cadence)
            !validInput(distance,duration,cadence)
            || !allPositive(distance,duration,cadence)
        
        )
             return alert('input have to be posiitve')
             //-------creating objet of Runnning class------/
              workout=new Running([lat,lng], distance,duration,cadence)

         }

         //3. if workout is cycling , create cycling object
         if(type==='cycling'){
            const elevation=+inputElevation.value;
            if(!validInput(distance,duration,elevation)
             || !allPositive(distance,duration)
            )
             return alert('input have to be posiitve')

             //-----------creating object of cycling classs--------/
            workout=new Cycling([lat,lng], distance,duration,elevation)



         }

         //4. add new obejct to workout array
             this.#workouts.push(workout);
            //  console.log(workout);


         //5. rander workout on map as marker
         this.randerWorkoutMarker(workout);

           

         //6. rander workout on list
         this._randerWorkout(workout);



          //7. ---------hide form + clear input field------------//
          this._hideForm();

          //8. Set Local storage too all workout
          this._setLocalStorage();
                  

    }

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    randerWorkoutMarker(workout){
          //-----------------display marker------------------------/

                 L.marker(workout.coords).addTo(this.#map)
                .bindPopup(L.popup({
                    maxWidth:250,
                    minWidth:100,
                    autoClose:false,   //by defalut its true check on leaflet docs popup method
                    closeOnClick:false,
                    className:`${workout.type}-popup`,  //css class for using the property of this classs on popup



                }))
            //    -----to show the content on popup  from popup method layer docs
                .setPopupContent(`${workout.type=== 'running' ?'🏃‍♂️' : '🚴‍♀️' }${workout.description}`)

                .openPopup();


        
    }

    // /---------randering workout on list ---------/
    //252
    _randerWorkout(workout){
        let html=`
        <li class="workout workout--${workout.type}" data-id="${workout.id}">
          <h2 class="workout__title">${workout.description}</h2>
          <div class="workout__details">
            <span class="workout__icon">${workout.type=== 'running' ?'🏃‍♂️' : '🚴‍♀️' }</span>
            <span class="workout__value">${workout.distance}</span>
            <span class="workout__unit">km</span>
          </div>
          <div class="workout__details">
            <span class="workout__icon">⏱</span>
            <span class="workout__value">${workout.duration}</span>
            <span class="workout__unit">min</span>
          </div>`;
          if(workout.type==='running')
            html+=` 
         <div class="workout__details">
            <span class="workout__icon">⚡️</span>
            <span class="workout__value">${workout.pace.toFixed(1)}</span>
            <span class="workout__unit">min/km</span>
          </div>
          <div class="workout__details">
            <span class="workout__icon">🦶🏼</span>
            <span class="workout__value">${workout.cadence}</span>
            <span class="workout__unit">spm</span>
          </div>
        </li>`;
        if(workout.type==='cycling')
            html+=`<div class="workout__details">
            <span class="workout__icon">⚡️</span>
            <span class="workout__value">${workout.speed.toFixed(1)}</span>
            <span class="workout__unit">km/h</span>
          </div>
          <div class="workout__details">
            <span class="workout__icon">⛰</span>
            <span class="workout__value">${workout.elevationGain}</span>
            <span class="workout__unit">m</span>
          </div>`;
         form.insertAdjacentHTML('afterend',html) 

    }

  _moveToPopup(e) {
    // BUGFIX: When we click on a workout before the map has loaded, we get an error. But there is an easy fix:
    if (!this.#map) return;

    const workoutEl = e.target.closest('.workout');

    if (!workoutEl) return;

    const workout = this.#workouts.find(
      work => work.id === workoutEl.dataset.id
    );

    this.#map.setView(workout.coords, this.#mapZoomLevel, {
      animate: true,
      pan: {
        duration: 1,
      },
    });


  
    }
  _setLocalStorage(){
    //conver the string to object by JSON 
        localStorage.setItem('workouts', JSON.stringify(this.#workouts));

  }
  _getLocalStorage(){
    //json,parse conver the string to object is arrays
   const data= JSON.parse(localStorage.getItem('workouts') )  //storee key

    if(!data) return;
    this.#workouts=data;
    this.#workouts.forEach(work=>{
      this._randerWorkout(work);
    })
  }
  resetButtonFUn(){
 console.log(resetBtn);
    localStorage.removeItem('workouts');
    location.reload();
  

  }
  
}



///creating object of App class
const app=new App();

