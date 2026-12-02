/* FlowByte: Challenge text (Main and Bonus) and the challenges panel, plus fitting the side panel. */

const MAIN_CHALLENGES = {
  cross: [
    {
      t: "Green for go",
      d: "Make the car lights show green and the pedestrian light show the red man.",
      h: "One Output block can switch on more than one thing. Switch GreenLight and RedMan ON.",
    },
    {
      t: "Change the lights",
      d: "Change the car lights from green to amber to red, waiting 2 seconds between each, then back to green. Repeat forever.",
      h: "Use a Process block to wait. In each Output block, switch the old colour OFF and the new colour ON. Join the last block back to the first Output block.",
    },
    {
      t: "Wait for the button",
      d: "Keep the car lights on green until someone presses the crossing button. Then change them to amber and red as before.",
      h: "Add a Decision: Is CrossButton ON? Join the No arrow back into the same Decision so that it keeps checking.",
    },
    {
      t: "Let people cross",
      d: "When the car lights are red, show the green man for 5 seconds, then the red man again. Then show red and amber together for 2 seconds before going back to green, like real UK traffic lights.",
      h: "Order: cars red → green man → wait → red man → red and amber → green.",
    },
    {
      t: "Flashing green man",
      d: "Before the red man comes back, make the green man flash on and off 4 times.",
      h: "Green man ON, wait 0.5 seconds, green man OFF, wait 0.5 seconds. Repeat those four blocks 4 times.",
    },
  ],
  light: [
    {
      t: "Let there be light",
      d: "Switch the Lamp ON, then end the flowchart.",
      h: "Start → Output (Lamp ON) → End.",
    },
    {
      t: "Flashing",
      d: "Make the lamp flash: on for 1 second, off for 1 second, forever.",
      h: "Use two Process blocks to wait. Join the last block back to the first Output block.",
    },
    {
      t: "Only at night",
      d: "Flash the lamp only when it is night. During the day, keep it off.",
      h: "Add a Decision: Is NightSensor ON? Use the Night time button to test it.",
    },
    {
      t: "Foggy night",
      d: "After every 3 flashes, switch the Foghorn ON for 2 seconds.",
      h: "Repeat the flash blocks 3 times, then add Foghorn ON, wait 2 seconds, Foghorn OFF.",
    },
    {
      t: "Your own pattern",
      d: "Every real lighthouse has its own flash pattern, so ships know which one it is. Make yours: 2 quick flashes, then a 3 second gap, then the foghorn for 2 seconds.",
      h: "Quick flashes could be 0.3 seconds on and 0.3 seconds off. Check Is NightSensor ON? once each time round.",
    },
  ],
  green: [
    {
      t: "Too cold",
      d: "If the temperature is below 18 °C, switch the Heater ON. Otherwise, switch it OFF. Keep checking.",
      h: "Decision: Is Temperature < 18? Join both arrows back so that it checks again. Drag the Temperature slider to test it.",
    },
    {
      t: "Too hot",
      d: "Also switch the Fan ON when it is above 26 °C, and OFF when it cools down.",
      h: "Add a second Decision on the No side of the first one: Is Temperature > 26?",
    },
    {
      t: "Thirsty plants",
      d: "Switch the Sprinkler ON when the soil moisture is below 40%, and OFF when it is not.",
      h: "Check the moisture after you have checked the temperature, then join back to the start.",
    },
    {
      t: "Don't flood them",
      d: "Water for 3 seconds, then switch the Sprinkler OFF and wait 5 seconds so the water soaks in before you check again.",
      h: "Sprinkler ON → wait 3 → Sprinkler OFF → wait 5.",
    },
    {
      t: "Heatwave",
      d: "On very hot days (above 30 °C) the soil dries out quickly. Switch the Fan ON and water the plants for 2 seconds as well.",
      h: "Add Is Temperature > 30? before your other checks. If Yes, switch the Fan and Sprinkler ON, wait 2, then switch the Sprinkler OFF.",
    },
  ],
  carpark: [
    {
      t: "Stop!",
      d: "Switch the RedLight ON, keep the barrier down and keep the FULL sign off.",
      h: "One Output block: RedLight ON, GreenLight OFF, BarrierUp OFF, FullSign OFF.",
    },
    {
      t: "Car arrives",
      d: "Wait for a car. Then lift the barrier and show green for 4 seconds, then lower the barrier and go back to red.",
      h: "Decision: Is CarSensor ON? Join the No arrow back so that it keeps checking. Press Car arrives to bring a car.",
    },
    {
      t: "Ticket, please",
      d: "Only lift the barrier once the driver has pressed the ticket button.",
      h: "After the car arrives, add a second Decision: Is TicketButton ON?",
    },
    {
      t: "Don't hit the car",
      d: "Keep the barrier up while the car is still there. Only lower it 1 second after the car has gone.",
      h: "Decision: Is CarSensor ON? If Yes, keep checking. If No, wait 1 second, then lower the barrier.",
    },
    {
      t: "Car park full",
      d: "When the car park is full, switch the FULL sign ON and don't let any more cars in. When there is space again, switch the sign OFF.",
      h: "Check Is FullSensor ON? before you check for a car. Use the Car park full button to test it.",
    },
  ],
  doors: [
    {
      t: "Open sesame",
      d: "When someone is outside, open the doors, wait 3 seconds, then close them.",
      h: "Decision: Is OutsideSensor ON? Press Person outside to make someone arrive.",
    },
    {
      t: "Way out",
      d: "Open the doors for people inside the shop as well.",
      h: "Add a Decision for InsideSensor on the No side of the first one.",
    },
    {
      t: "Warning light",
      d: "Switch the WarningLight ON whenever the doors are open, and OFF when they close.",
      h: "Switch WarningLight in the same Output blocks as DoorMotor.",
    },
    {
      t: "Wait for them",
      d: "Keep the doors open while anyone is still at a sensor. Only close them 2 seconds after both sensors are OFF.",
      h: "After opening, keep checking both sensors before you start the 2 second wait.",
    },
    {
      t: "Flashing warning",
      d: "Make the WarningLight flash every half a second while the doors are open, but still close the doors 2 seconds after everyone has gone.",
      h: "Inside your checking loop: WarningLight ON, wait 0.5, WarningLight OFF, wait 0.5, then check the sensors again.",
    },
  ],
  alarm: [
    {
      t: "Armed light",
      d: "Switch the ArmedLight ON when the alarm is set, and OFF when it is not.",
      h: "Decision: Is AlarmSet ON? Join both arrows back so that it checks again. Use the Set the alarm button.",
    },
    {
      t: "Door alarm",
      d: "When the alarm is set and the door opens, switch the Siren ON.",
      h: "After Is AlarmSet ON?, add a Decision: Is DoorSensor ON?",
    },
    {
      t: "Intruder!",
      d: "Switch the Siren ON if someone moves inside as well.",
      h: "Add a Decision for MotionSensor on the No side of the door check.",
    },
    {
      t: "Flash until stopped",
      d: "When the alarm goes off, make the Siren flash ON and OFF every second and switch the Lights ON. When someone unsets the alarm, switch everything OFF.",
      h: "After each flash, check Is AlarmSet ON? again. If No, switch everything OFF.",
    },
    {
      t: "Entry delay",
      d: "Real alarms give you time to type in your code. When the door opens, wait 10 seconds and only switch the Siren ON if the alarm is still set.",
      h: "For an extra challenge, flash the ArmedLight during the 10 seconds as a countdown.",
    },
  ],
  wash: [
    {
      t: "Safety first",
      d: "Only lock the door when the door is shut and the Start button has been pressed.",
      h: "Two Decisions: Is DoorClosed ON? then Is StartButton ON? Then an Output block: DoorLock ON.",
    },
    {
      t: "Fill up",
      d: "Switch the WaterValve ON until the water level reaches 80%, then switch it OFF.",
      h: "Decision: Is WaterLevel ≥ 80? Join the No arrow back into the same Decision.",
    },
    {
      t: "Warm wash",
      d: "Heat the water to 40 °C, then switch the Heater OFF.",
      h: "Same idea: Is Temperature ≥ 40? The heater only works when there is water in the drum.",
    },
    {
      t: "Spin and drain",
      d: "Spin the drum for 5 seconds, then pump the water out until the level is 5% or less, then unlock the door.",
      h: "DrumMotor ON → wait 5 → DrumMotor OFF and DrainPump ON → Is WaterLevel ≤ 5? → DrainPump OFF and DoorLock OFF.",
    },
    {
      t: "Rinse cycle",
      d: "After draining, fill with cold water, spin and drain again before unlocking the door.",
      h: "Add the fill, spin and drain blocks a second time, but leave the heater out.",
    },
  ],
  lift: [
    {
      t: "Doors",
      d: "Open the lift doors for 2 seconds, then close them.",
      h: "Output Doors ON → wait 2 → Doors OFF.",
    },
    {
      t: "Going up",
      d: "When someone calls from floor 2, go up until the lift reaches floor 2, then stop and open the doors.",
      h: "Decision: Is Call2 ON? → MotorUp ON → Is LiftAt2 ON? (join No back to itself) → MotorUp OFF → Doors ON.",
    },
    {
      t: "Coming down",
      d: "Do the same for someone calling from the ground floor (G).",
      h: "Use MotorDown and the LiftAtG sensor.",
    },
    {
      t: "The middle floor",
      d: "Answer calls from floor 1. The lift must work out whether to go up or down.",
      h: "If the lift is at G (Is LiftAtG ON?), it needs to go up. Otherwise, it needs to go down. Stop when LiftAt1 is ON.",
    },
    {
      t: "Ready for anything",
      d: "Make the lift answer a call from any floor, wherever it is. It must close the doors before moving and open them when it arrives.",
      h: "Check each call button in turn. For each one, work out whether the lift needs to go up, go down or just open the doors.",
    },
  ],
  rail: [
    {
      t: "All clear",
      d: "With no train coming, keep the barrier up and all the lights off.",
      h: "One Output block: Amber, RedLeft, RedRight and BarrierDown all OFF.",
    },
    {
      t: "Train coming!",
      d: "When a train is on the line, lower the barrier. Raise it again once the train has gone.",
      h: "Decision: Is TrainSensor ON? Join the No arrow back so it keeps checking. Press Send a train to test it.",
    },
    {
      t: "Amber warning",
      d: "Show the Amber light for 3 seconds before the barrier comes down. Every train must still cross safely.",
      h: "Amber ON → wait 3 → Amber OFF and BarrierDown ON.",
    },
    {
      t: "Flashing reds",
      d: "While the barrier is down, flash RedLeft and RedRight one after the other, every half a second.",
      h: "RedLeft ON and RedRight OFF → wait 0.5 → RedLeft OFF and RedRight ON → wait 0.5. Keep doing this while TrainSensor is ON.",
    },
    {
      t: "Train after train",
      d: "Make the crossing work for train after train. After each train, switch the red lights off and raise the barrier, ready for the next one.",
      h: "When TrainSensor goes OFF, switch everything OFF and join back to the start, ready to check for the next train.",
    },
  ],
};
/** The bonus challenges for each mimic (they use subprograms). */
const BONUS_CHALLENGES = {
  cross: [
    {
      t: "FlashGreenMan",
      d: "Make a subprogram called FlashGreenMan that flashes the green man on and off once. Use it 4 times in your main flowchart.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "StopCars and StartCars",
      d: "Make two subprograms, StopCars and StartCars, and use them to make your main flowchart short and easy to read.",
      h: "StopCars: green → amber → red. StartCars: red and amber → green.",
    },
  ],
  light: [
    {
      t: "Flash",
      d: "Make a subprogram called Flash (lamp on 0.3 seconds, off 0.3 seconds). Use it to build your lighthouse's pattern.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "SoundFoghorn",
      d: "Add a second subprogram called SoundFoghorn and use both subprograms in your main flowchart.",
      h: "Each subprogram needs its own Start and End blocks.",
    },
  ],
  green: [
    {
      t: "Heating",
      d: "Move all the temperature checks into a subprogram called Heating.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "Watering",
      d: "Move the moisture checks into a subprogram called Watering. Your main flowchart should just use Heating, then Watering, forever.",
      h: "Main flowchart: Start → Heating → Watering → join back to Heating.",
    },
  ],
  carpark: [
    {
      t: "LetCarIn",
      d: "Make a subprogram called LetCarIn that lifts the barrier, waits for the car to go, then lowers it.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "FlashGreen",
      d: "Make a subprogram called FlashGreen that flashes the GreenLight 3 times to tell the driver to go. Use it inside LetCarIn.",
      h: "A subprogram can use another subprogram.",
    },
  ],
  doors: [
    {
      t: "OpenDoors",
      d: "Make a subprogram called OpenDoors that opens the doors, waits until both sensors are OFF, then closes them. Use it for both sensors.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
  ],
  alarm: [
    {
      t: "SoundAlarm",
      d: "Make a subprogram called SoundAlarm that flashes the Siren until the alarm is unset.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "EntryDelay",
      d: "Make a subprogram called EntryDelay for the 10 second countdown, and use it before SoundAlarm.",
      h: "Flash the ArmedLight inside EntryDelay as a warning.",
    },
  ],
  wash: [
    {
      t: "Fill, Spin, Drain",
      d: "Make three subprograms called Fill, Spin and Drain.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "Wash and rinse",
      d: "Use your subprograms to do a full wash and a rinse without repeating any blocks.",
      h: "Main flowchart: Fill → heat → Spin → Drain → Fill → Spin → Drain.",
    },
  ],
  lift: [
    {
      t: "GoToG and GoTo2",
      d: "Make subprograms called GoToG and GoTo2 that move the lift to that floor and open the doors.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "GoTo1",
      d: "Add a GoTo1 subprogram that works out whether to go up or down, then answer calls from all three floors.",
      h: "Main flowchart: check each call button and use the matching subprogram.",
    },
  ],
  rail: [
    {
      t: "FlashReds",
      d: "Make a subprogram called FlashReds that flashes the left light and then the right light once. Use it while the barrier is down.",
      h: "Open Advanced and click New subprogram. Click its Start block to rename it. Then add a Subprogram block to your main flowchart and choose your subprogram.",
    },
    {
      t: "CloseCrossing and OpenCrossing",
      d: "Make two subprograms: CloseCrossing (amber, then barrier down) and OpenCrossing (lights off, barrier up). Use them so your main flowchart is short and clear.",
      h: "Main flowchart: wait for a train → CloseCrossing → flash until the train has gone → OpenCrossing.",
    },
  ],
};
/** The key for this mimic's done challenges. */
const challengeKey = () => "flowlab-ch-" + flow.m,
  /** Which challenges have been passed, by mimic and number (this visit only). */
  challengeDone = {},
  /** The list of which challenges are done for this mimic (kept in memory only). */
  getChallengeDone = () => (challengeDone[challengeKey()] || []).slice(),
  /** Saves the list of done challenges for this mimic. */
  setChallengeDone = (doneList) => {
    challengeDone[challengeKey()] = doneList.slice();
  };
/** The mimic the panel was last drawn for, the open tab, the chosen challenge and the latest check results. */
let challengeMimic = null,
  challengeTab = 0,
  challengeSelected = null,
  challengeResults = {};
/** A key for the flowchart's blocks and arrows, ignoring where the blocks are placed. */
const logicKey = () => JSON.stringify([flow.n.map(({ x, y, ...rest }) => rest), flow.e, flow.vars]);
/** Called when the flowchart changes after a failed check: removes the highlight and marks the old message as out of date. */
function flowchartChangedSinceCheck() {
  failedKey = "";
  mistakeIds = new Set();
  Object.values(challengeResults).forEach((result) => {
    if (!result.ok) result.stale = true;
  });
  setTimeout(renderChallenges, 0);
}
/** Removes the mistake highlight. */
function clearMistake() {
  if (!mistakeIds.size) return;
  mistakeIds = new Set();
  draw();
}
/** Everyday words the challenge messages use for each mimic's inputs and outputs. */
const MISTAKE_WORDS = {
  light: { Lamp: ["flash", "flashes", "flashing"], NightSensor: ["night", "day", "daytime"] },
  cross: { CrossButton: ["button"], RedLight: ["cars are on red"], GreenLight: ["cars on green"] },
  green: {
    Temperature: ["°c", "hot", "cold", "temperature"],
    SoilMoisture: ["soil", "dry"],
    Sprinkler: ["water", "watering"],
  },
  carpark: { FullSign: ["full sign"], FullSensor: ["full"], BarrierUp: ["barrier"] },
  doors: { DoorMotor: ["door", "doors"], OutsideSensor: ["outside"], InsideSensor: ["inside"] },
  alarm: { AlarmSet: ["alarm", "set", "unset"], Lights: ["lights"] },
  wash: {
    DrumMotor: ["drum", "spin"],
    WaterValve: ["fill", "water"],
    DrainPump: ["drain"],
    WaterLevel: ["water reaches", "%"],
    StartButton: ["start"],
    DoorClosed: ["door"],
  },
  lift: {
    MotorUp: ["motor", "go up", "up", "moves"],
    MotorDown: ["motor", "down", "moves"],
    LiftAtG: ["reaches floor g", "stop at floor g"],
    LiftAt1: ["reaches floor 1", "stop at floor 1"],
    LiftAt2: ["reaches floor 2", "stop at floor 2"],
    Call1: ["call from floor 1"],
    Call2: ["call from floor 2"],
    CallG: ["call from floor g", "call from g"],
  },
  rail: {
    BarrierDown: ["barrier"],
    RedLeft: ["red", "flash"],
    RedRight: ["red", "flash"],
    TrainSensor: ["train"],
  },
};
/** The ways a mimic input or output might be written in a message, e.g. GreenMan → "greenman", "green man". */
function namePhrases(name, allNames) {
  const words = name.replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase(),
    first = words.split(" ")[0],
    phrases = [name.toLowerCase(), words];
  /* A distinctive first word on its own, like "barrier" for BarrierUp. */
  if (
    first.length >= 4 &&
    allNames.filter((other) => other.toLowerCase().startsWith(first)).length == 1
  )
    phrases.push(first);
  phrases.push(...((MISTAKE_WORDS[flow.m] || {})[name] || []));
  return [...new Set(phrases)];
}
/** Works out which blocks to point at after a failed check, and a sentence explaining why. */
function findMistake(result) {
  const run = lastVirtualRun;
  if (run && run.errId && nodeById(run.errId))
    return { ids: [run.errId], why: "Your flowchart stopped at the highlighted block." };
  const message = (result.m || "").toLowerCase(),
    mimic = MIMICS[flow.m],
    inputNames = Object.keys(mimic.inp),
    allNames = [...mimic.out, ...inputNames],
    mentioned = (name) =>
      namePhrases(name, allNames).some((phrase) =>
        new RegExp(
          "(^|[^a-z0-9])" + phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "s?(?![a-z0-9])",
        ).test(message),
      ),
    outputs = mimic.out.filter(mentioned),
    inputs = inputNames.filter(mentioned),
    ids = flow.n
      .filter(
        (block) =>
          (block.t == "out" && (block.o || []).some((value) => outputs.includes(value.a))) ||
          (block.t == "dec" &&
            inputs.some(
              (name) => block.i == name || block.cv == name || (block.q || "").includes(name),
            )) ||
          (block.t == "end" && /\bend block/.test(message)),
      )
      /* Decisions first (they choose what happens), then at most four blocks in all. */
      .sort((first, second) => (second.t == "dec") - (first.t == "dec"))
      .slice(0, 4)
      .map((block) => block.id);
  if (!ids.length) {
    if (outputs.length)
      return {
        ids: [],
        why: "No block switches " + outputs.join(" or ") + " yet. Add an Output block for it.",
      };
    if (inputs.length)
      return {
        ids: [],
        why: "No Decision block checks " + inputs.join(" or ") + " yet.",
      };
    return null;
  }
  const neverRan = run ? ids.filter((id) => !run.visited.has(id)) : [];
  if (neverRan.length == ids.length)
    return {
      ids,
      why:
        (ids.length == 1 ? "The highlighted block never ran" : "The highlighted blocks never ran") +
        " during the test. Check the arrows and decisions that lead to " +
        (ids.length == 1 ? "it." : "them."),
    };
  /* Name only the inputs and outputs the highlighted blocks actually use. */
  const chosen = ids.map(nodeById),
    usedNames = [...outputs, ...inputs].filter((name) =>
      chosen.some(
        (block) =>
          (block.o || []).some((value) => value.a == name) ||
          block.i == name ||
          block.cv == name ||
          (block.q || "").includes(name),
      ),
    ),
    subject =
      usedNames.length > 1
        ? usedNames.slice(0, -1).join(", ") + " and " + usedNames[usedNames.length - 1]
        : usedNames[0] || "";
  return {
    ids,
    why:
      (ids.length == 1 ? "Look at the highlighted block" : "Look at the highlighted blocks") +
      (subject ? " that " + (ids.length == 1 ? "uses " : "use ") + subject + "." : "."),
  };
}
/** Scrolls the canvas so the first highlighted block is in view. */
function showMistake() {
  const block = nodeById([...mistakeIds][0]);
  if (!block) return;
  $("#cv").scrollTo({
    left: Math.max(0, block.x * zoom - 120),
    top: Math.max(0, block.y * zoom - 120),
    behavior: "smooth",
  });
}
/** Draws the challenges panel: Main/Bonus/Bugs tabs, the numbered challenge buttons and the current challenge card with its hint, check button and teacher answer. */
function renderChallenges() {
  const mainList = MAIN_CHALLENGES[flow.m],
    bonusList = BONUS_CHALLENGES[flow.m] || [],
    bugList = BUG_CHALLENGES[flow.m] || [],
    panel = $("#chbox");
  panel.hidden = !mainList;
  layoutAside();
  if (!mainList) return;
  const done = getChallengeDone(),
    mainCount = mainList.length,
    bonusCount = bonusList.length;
  taskLoad(flow.m);
  if (challengeMimic !== flow.m) {
    challengeMimic = flow.m;
    /* A fresh mimic with nothing done yet: make the panel glow briefly so students see where to look. */
    if (!done.some(Boolean)) {
      panel.classList.remove("nudge");
      void panel.offsetWidth;
      panel.classList.add("nudge");
      panel.addEventListener("animationend", () => panel.classList.remove("nudge"), { once: true });
    }
    challengeTab = mainList.every((challenge, index) => done[index]) && bonusCount ? 1 : 0;
    challengeSelected = null;
  }
  const list = [mainList, bonusList, bugList][challengeTab] || mainList,
    listOffset = [0, mainCount, mainCount + bonusCount][challengeTab] || 0;
  if (challengeSelected == null || challengeSelected >= list.length) {
    const firstUndone = list.findIndex((challenge, index) => !done[listOffset + index]);
    challengeSelected = firstUndone < 0 ? list.length - 1 : firstUndone;
  }
  /** How many of the challenges in a list are done. */
  const countDone = (items, offset) =>
      items.filter((challenge, index) => done[offset + index]).length,
    current = list[challengeSelected],
    globalIndex = listOffset + challengeSelected,
    numberPrefix = ["", "B", "F"][challengeTab],
    isBug = challengeTab == 2;
  /* Overall progress across every tab, shown in the header and as a bar. */
  const total = mainCount + bonusCount + bugList.length,
    doneCount = Array.from({ length: total }, (item, index) => done[index]).filter(Boolean).length;
  $("#chprog").textContent = doneCount + " of " + total + " done";
  $("#chbarf").style.width = (total ? (100 * doneCount) / total : 0) + "%";
  panel.classList.toggle("alldone", total > 0 && doneCount == total);
  /** The HTML for one tab button. */
  const tabButton = (tabIndex, labelText, tick) =>
    `<button role="tab" aria-selected="${challengeTab == tabIndex}" class="${challengeTab == tabIndex ? "on" : ""}" data-ct="${tabIndex}">${labelText} <span>${tick}</span></button>`;
  $("#chtabs").innerHTML =
    tabButton(0, "Main", countDone(mainList, 0) ? countDone(mainList, 0) + "✓" : "") +
    (bonusCount
      ? tabButton(
          1,
          "Bonus",
          countDone(bonusList, mainCount) ? countDone(bonusList, mainCount) + "✓" : "",
        )
      : "") +
    (bugList.length
      ? tabButton(
          2,
          "Bugs",
          countDone(bugList, mainCount + bonusCount)
            ? countDone(bugList, mainCount + bonusCount) + "✓"
            : "",
        )
      : "");
  /** The short name of a challenge, like "Challenge 3" or "Fix the bug 1". */
  const challengeName = (globalIndex) =>
      globalIndex >= mainCount + bonusCount
        ? "Fix the bug " + (globalIndex - mainCount - bonusCount + 1)
        : globalIndex >= mainCount
          ? "Challenge B" + (globalIndex - mainCount + 1)
          : "Challenge " + (globalIndex + 1),
    /** The title of a challenge. */
    challengeTitle = (globalIndex) =>
      (
        (globalIndex >= mainCount + bonusCount
          ? bugList[globalIndex - mainCount - bonusCount]
          : globalIndex >= mainCount
            ? bonusList[globalIndex - mainCount]
            : mainList[globalIndex]) || {}
      ).t || "";
  const hasNext =
    challengeSelected < list.length - 1 ||
    (challengeTab == 0 && (bonusCount || bugList.length)) ||
    (challengeTab == 1 && bugList.length);
  $("#chl").innerHTML =
    (currentTask && (currentTask.msg || currentTask.gi >= 0)
      ? `<p class="tskm"><button class="tskx" title="Remove this task" aria-label="Remove this task">✕</button><b>📌 Task from your teacher</b>${currentTask.msg ? escapeHtml(currentTask.msg) : ""}${currentTask.gi >= 0 ? (currentTask.msg ? " " : "") + challengeName(currentTask.gi) + ": " + escapeHtml(challengeTitle(currentTask.gi)) : ""}</p>`
      : "") +
    `<div class="chs">${list.map((challenge, index) => `<button class="chc${done[listOffset + index] ? " dn" : ""}${index == challengeSelected ? " sel" : ""}${currentTask && currentTask.gi == listOffset + index ? " tk" : ""}" data-cs="${index}" aria-label="${["Challenge", "Bonus challenge", "Fix the bug"][challengeTab]} ${index + 1}${done[listOffset + index] ? ", done" : ""}" aria-current="${index == challengeSelected}">${done[listOffset + index] ? "✓" : numberPrefix + (index + 1)}</button>`).join("")}${challengeTab == 1 ? `<span class="chx">Subprograms are in the Advanced menu.</span>` : isBug ? `<span class="chx">Load a broken flowchart and fix it.</span>` : ""}</div>` +
    `<div class="chcard${challengeTab == 1 ? " bon" : isBug ? " bug" : ""}${done[globalIndex] ? " dn" : ""}"><span class="chlab">${isBug ? "Fix this" : challengeTab == 1 ? "Bonus task" : "Your task"}</span><div class="cth"><b>${numberPrefix}${challengeSelected + 1}. ${escapeHtml(current.t)}</b>${challengeTab == 1 ? `<span class="bt">Bonus</span>` : isBug ? `<span class="bt bgt">Bug</span>` : `<span class="lv" aria-label="Level ${challengeSelected + 1} of ${mainCount}">${"★".repeat(challengeSelected + 1)}</span>`}</div><p>${escapeHtml(current.d)}</p>${isBug ? `<button class="chlb">Load the broken flowchart</button>` : ""}<p class="chh" hidden>💡 ${escapeHtml(current.h)}</p>${challengeResults[flow.m + globalIndex] ? `<p class="chr ${challengeResults[flow.m + globalIndex].ok ? "ok" : challengeResults[flow.m + globalIndex].stale ? "stale" : "no"}" role="status">${challengeResults[flow.m + globalIndex].ok ? (isBug ? "✅ Fixed! The flowchart works now." : "✅ Well done! Your flowchart passes this challenge.") + (hasNext ? ` <button class="chn">Next →</button>` : "") : (challengeResults[flow.m + globalIndex].stale ? "🔁 You’ve changed your flowchart since the last check. Press the button below to test it again." : "❌ Not yet: " + escapeHtml(challengeResults[flow.m + globalIndex].m)) + (challengeResults[flow.m + globalIndex].look && !challengeResults[flow.m + globalIndex].stale ? `<span class="chlook">👀 ${escapeHtml(challengeResults[flow.m + globalIndex].look)}${mistakeIds.size ? ` <button class="chsm">Show me</button>` : ""}</span>` : "")}</p>` : ""}<div class="chf"><button class="chhb" aria-expanded="false">Show hint</button><button class="chta" title="For teachers: load a working answer">Teacher answer</button><span class="sp"></span><button class="chd pri${done[globalIndex] ? " on" : ""}" title="Test your flowchart on this challenge">${done[globalIndex] ? "✓ Passed · check again" : isBug ? "Check my fix" : "Check my answer"}</button></div></div>`;
  const panelEl = $("#chl");
  $("#chtabs")
    .querySelectorAll("[data-ct]")
    .forEach(
      (tabEl) =>
        (tabEl.onclick = () => {
          challengeTab = +tabEl.dataset.ct;
          challengeSelected = null;
          clearMistake();
          renderChallenges();
        }),
    );
  panelEl.querySelectorAll("[data-cs]").forEach(
    (numberEl) =>
      (numberEl.onclick = () => {
        challengeSelected = +numberEl.dataset.cs;
        clearMistake();
        renderChallenges();
      }),
  );
  panelEl.querySelector(".chhb").onclick = (event) => {
    const hint = panelEl.querySelector(".chh"),
      wasHidden = hint.hidden;
    hint.hidden = !wasHidden;
    event.target.textContent = wasHidden ? "Hide hint" : "Show hint";
    event.target.setAttribute("aria-expanded", wasHidden);
    fitAside();
  };
  {
    const loadBroken = panelEl.querySelector(".chlb");
    if (loadBroken)
      loadBroken.onclick = () => {
        loadSolution(current.b);
        setStatus("Broken flowchart loaded. Run it to see what goes wrong, then fix it.");
      };
  }
  {
    const teacherButton = panelEl.querySelector(".chta");
    if (teacherButton)
      teacherButton.onclick = () => {
        if (teacherUnlocked) return loadAnswer(globalIndex);
        if (panelEl.querySelector(".tcode")) return;
        const form = document.createElement("form");
        form.className = "tcode";
        form.innerHTML = `<input type="password" placeholder="Teacher code" aria-label="Teacher code" autocomplete="off"><button class="pri">Show answer</button>`;
        panelEl.querySelector(".chcard").append(form);
        const codeInput = form.querySelector("input");
        codeInput.focus();
        form.onsubmit = (event) => {
          event.preventDefault();
          if (hashCode(codeInput.value) == TEACHER_CODE_HASH) {
            teacherUnlocked = true;
            form.remove();
            loadAnswer(globalIndex);
          } else {
            codeInput.value = "";
            codeInput.placeholder = "Wrong code, try again";
            setStatus("That teacher code isn’t right.");
          }
        };
      };
  }
  {
    const removeTask = panelEl.querySelector(".tskx");
    if (removeTask)
      removeTask.onclick = () => {
        delete TASKS[flow.m];
        currentTask = null;
        renderChallenges();
      };
  }
  {
    const showButton = panelEl.querySelector(".chsm");
    if (showButton) showButton.onclick = showMistake;
  }
  {
    const nextButton = panelEl.querySelector(".chn");
    if (nextButton)
      nextButton.onclick = () => {
        if (challengeSelected < list.length - 1) challengeSelected++;
        else {
          challengeTab = challengeTab == 0 && bonusCount ? 1 : 2;
          challengeSelected = null;
        }
        renderChallenges();
      };
  }
  panelEl.querySelector(".chd").onclick = () => {
    stopRun();
    liveOutputs = {};
    paintMimic();
    lastVirtualRun = null;
    const result = checkChallenge(globalIndex);
    challengeResults[flow.m + globalIndex] = result;
    mistakeIds = new Set();
    failedKey = result.ok ? "" : logicKey();
    if (!result.ok) {
      const mistake = findMistake(result);
      if (mistake) {
        result.look = mistake.why;
        mistakeIds = new Set(mistake.ids);
        mistakeKey = logicKey();
      }
    }
    draw();
    const doneList = getChallengeDone();
    if (result.ok && !doneList[globalIndex]) {
      doneList[globalIndex] = true;
      setChallengeDone(doneList);
    }
    setStatus(
      result.ok
        ? isBug
          ? "Bug fixed!"
          : "Challenge passed!"
        : "Not quite yet. Read the message in the challenge box.",
    );
    renderChallenges();
  };
  fitAside();
}
/* The – button that hides or shows the challenges. */
$("#cht").onclick = () => {
  const list = $("#chin"),
    hide = !list.hidden;
  list.hidden = hide;
  $("#cht").textContent = hide ? "+" : "–";
  $("#cht").title = hide ? "Show the challenges" : "Hide the challenges";
  $("#cht").setAttribute("aria-expanded", !hide);
  fitAside();
};

/** Shrinks the mimic picture if needed so the side panel fits without scrolling. */
function fitAside() {
  try {
    fitAsideNow();
  } catch {}
}
/** Does the work for fitAside (wrapped in try so a layout problem never stops the app). */
function fitAsideNow() {
  const aside = document.querySelector("aside"),
    mimicSvg = $("#mimic svg");
  if (!aside || !mimicSvg) return;
  mimicSvg.style.maxHeight = mimicSvg.style.width = "";
  aside.classList.remove("wide");
  if (mimicFloating || isGcse || innerWidth <= 860 || document.body.classList.contains("home"))
    return;
  const viewBox = mimicSvg.viewBox.baseVal,
    ratio = viewBox && viewBox.width ? viewBox.height / viewBox.width : 210 / 260,
    mimicBox = $("#mbox"),
    others = [...aside.children].filter(
      (box) => box != mimicBox && box.offsetParent !== null && box.offsetHeight,
    );
  /** The tallest the mimic picture can be in the current layout so nothing scrolls off. */
  const roomForMimic = () => {
    const pictureHeight = mimicSvg.getBoundingClientRect().height,
      extra = aside.scrollHeight - aside.clientHeight;
    return Math.min(
      mimicSvg.parentElement.clientWidth * ratio,
      pictureHeight - Math.max(0, extra) - 1,
    );
  };
  /** Sets the mimic picture to this height, keeping its shape (narrower if needed). */
  const setMimicHeight = (height) => {
    height = Math.max(150, height);
    mimicSvg.style.maxHeight = height + "px";
    if (height / ratio < mimicSvg.parentElement.clientWidth - 1)
      mimicSvg.style.width = height / ratio + "px";
  };
  /* Layout 1: everything in one column, shrinking the mimic if the challenges would scroll off. */
  const stacked = roomForMimic();
  setMimicHeight(stacked);
  /* Layout 2: when the panel is wide, put the challenges beside the mimic so the mimic can grow. */
  if (
    others.length &&
    aside.clientWidth >= 640 &&
    !document.documentElement.classList.contains("bigtext")
  ) {
    mimicSvg.style.maxHeight = mimicSvg.style.width = "";
    aside.classList.add("wide");
    const besideRoom = roomForMimic();
    if (besideRoom > stacked + 10) setMimicHeight(besideRoom);
    else {
      aside.classList.remove("wide");
      mimicSvg.style.maxHeight = mimicSvg.style.width = "";
      setMimicHeight(stacked);
    }
  }
}
/* Refit the side panel when the window changes size. */
addEventListener("resize", () => fitAside());
/** Marks the page when the side panel has nothing in it, so the layout can use the space. */
function layoutAside() {
  document.body.classList.toggle(
    "asideEmpty",
    !!mimicFloating && !isGcse && $("#vbox").hidden && $("#chbox").hidden,
  );
}
