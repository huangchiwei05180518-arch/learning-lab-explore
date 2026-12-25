// One journey per live island line. Only real equipment and train events
// advance a ticket. A free walk or a map arrival never counts as a ride.
export function createTicket([origin,west,sports]){
  const stops=[west,origin,sports];
  let choice=sports,issued=false,checked=false,aboard=false,arrived=null;
  let queried=false,memo='';
  function reset(){
    issued=checked=aboard=false;
    arrived=null;
  }
  return {
    get choice(){return choice;},
    get issued(){return issued;},
    get checked(){return checked;},
    get queried(){return queried;},
    get boarded(){return aboard;},
    get arrived(){return arrived;},
    get complete(){return arrived===choice;},
    get memo(){return memo;},
    remember(text){memo=text.trim().slice(0,56);},
    get stops(){return stops;},
    get origin(){return origin;},
    select(id){
      const desired=[west,sports].find(p=>p.id===id);
      if(!desired||desired===choice)return false;
      choice=desired;
      reset();
      return true;
    },
    operate(key,on){
      if(key==='isleOffice')queried=true;
      if(key==='isleTicket'&&on){
        reset();
        issued=true;
      }
      if(key==='isleGate0'&&issued&&!aboard)checked=on;
    },
    board(at){
      if(issued&&at===origin.id&&arrived!==choice){
        aboard=true;
        arrived=null;
      }
    },
    exit(at){
      if(!aboard||arrived)return;
      arrived=stops.find(p=>p.id===at)||null;
    }
  };
}
