import client from "../services/plivoService.js";

// STEP 1 → MAKE OUTBOUND CALL
export const makeCall = async (req, res) => {
  try {
    const response = await client.calls.create(
      process.env.PLIVO_NUMBER,
      process.env.TARGET_NUMBER,
      `${process.env.BASE_URL}/answer`,
    );

    console.log("Call initiated:", response);

    res.send("Call initiated successfully");
  } catch (error) {
    console.error("Error initiating call:", error);

    res.status(500).send("Error initiating call");
  }
};

// STEP 2 → ANSWER CALL + ASK OTP
export const answerCall = (req, res) => {
  const xmlResponse = `
<Response>

    <GetDigits
        action="${process.env.BASE_URL}/verify-otp"
        method="POST"
        numDigits="4"
        timeout="10">

        <Speak>
            Please enter your 4 digit OTP.
        </Speak>

    </GetDigits>

</Response>
`;

  res.set("Content-Type", "text/xml");
  res.send(xmlResponse);
};

// STEP 3 → VERIFY OTP
export const verifyOtp = (req, res) => {
  const enteredOtp = req.body.Digits;

  const correctOtp = "1503";

  // CORRECT OTP
  if (enteredOtp === correctOtp) {
    const xmlResponse = `
<Response>

    <GetDigits
        action="${process.env.BASE_URL}/language"
        method="POST"
        numDigits="1"
        timeout="10">

        <Speak>
            Press 1 for English.
            Press 2 for Spanish.
        </Speak>

    </GetDigits>

</Response>
`;

    res.set("Content-Type", "text/xml");

    return res.send(xmlResponse);
  }

  // WRONG OTP
  const xmlResponse = `
<Response>

    <Speak>
        Incorrect OTP. Please try again.
    </Speak>

    <Redirect method="POST">
        ${process.env.BASE_URL}/answer
    </Redirect>

</Response>
`;

  res.set("Content-Type", "text/xml");

  res.send(xmlResponse);
};

// STEP 4 → LANGUAGE SELECTION
export const handleLanguage = (req, res) => {
  const languageChoice = req.body.Digits;

  let language = "English";

  if (languageChoice === "2") {
    language = "Spanish";
  }

  const xmlResponse = `
<Response>

    <GetDigits
        action="${process.env.BASE_URL}/menu"
        method="POST"
        numDigits="1"
        timeout="10">

        <Speak>
            You selected ${language}.

            Press 1 to play audio.

            Press 2 to connect to associate.
        </Speak>

    </GetDigits>

</Response>
`;

  res.set("Content-Type", "text/xml");

  res.send(xmlResponse);
};

// STEP 5 → FINAL MENU
export const handleMenu = (req, res) => {
  const choice = req.body.Digits;

  // PLAY AUDIO
  if (choice === "1") {
    const xmlResponse = `
<Response>

    <Speak>
        Playing audio now.
    </Speak>

    <Play>
        https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3
    </Play>

</Response>
`;

    res.set("Content-Type", "text/xml");

    return res.send(xmlResponse);
  }

  // CONNECT CALL
  if (choice === "2") {
    const xmlResponse = `
<Response>

    <Speak>
        Connecting your call.
    </Speak>

    <Dial
        callerId="${process.env.PLIVO_NUMBER}"
        timeout="60"
        timeLimit="3600">
        <Number>${process.env.PLIVO_ASSOCIATE_NUMBER}</Number>
    </Dial>

</Response>
`;

    res.set("Content-Type", "text/xml");

    return res.send(xmlResponse);
  }

  // INVALID INPUT
  const xmlResponse = `
<Response>

    <Speak>
        Invalid choice.
    </Speak>

    <Redirect method="POST">
        ${process.env.BASE_URL}/language
    </Redirect>

</Response>
`;

  res.set("Content-Type", "text/xml");

  res.send(xmlResponse);
};
