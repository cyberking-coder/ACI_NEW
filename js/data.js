/* Assessment content. Every text is [English, Hindi, Marathi].
   Question = [polarity, label, question, corrective habit, concern?]
   polarity +1: "Always" is healthiest · -1: "Never" is healthiest
   concern: a "Frequently"/"Always" answer triggers a professional-referral notice.
   NOTE: questions and scoring need professional review before launch. */
const SCALE = [
  ['Never', 'कभी नहीं', 'कधीच नाही'],
  ['Rarely', 'बहुत कम', 'क्वचित'],
  ['Occasionally', 'कभी-कभी', 'कधीकधी'],
  ['Frequently', 'अक्सर', 'वारंवार'],
  ['Always', 'हमेशा', 'नेहमी'],
];

const DIMENSIONS = [
{ id: 'physical', color: '#5c9e3a', sample: 65,
  name: ['Physical', 'शारीरिक', 'शारीरिक'],
  goal: ['Maintain a Healthy Body through Diet & Activity', 'आहार और गतिविधि से स्वस्थ शरीर बनाए रखना', 'आहार आणि हालचालीतून निरोगी शरीर राखणे'],
  guide: ['Fix your sleep and meal times first; activity becomes easier once those are steady.', 'पहले सोने और खाने का समय नियमित करें; फिर व्यायाम अपने आप आसान लगेगा।', 'आधी झोप आणि जेवणाच्या वेळा नियमित करा; मग व्यायाम आपोआप सोपा वाटेल.'],
  care: ['A warm foot soak and gentle foot massage before bed', 'सोने से पहले गुनगुने पानी में पैर और हल्की मालिश', 'झोपण्यापूर्वी कोमट पाण्यात पाय आणि हलका मसाज'],
  prog: ['Acupressure introduction session and a home foot-roller kit', 'एक्यूप्रेशर परिचय सत्र और घरेलू फुट-रोलर किट', 'अ‍ॅक्युप्रेशर परिचय सत्र आणि घरगुती फूट-रोलर किट'],
  q: [
  [-1, ['Undisturbed sleep', 'शांत नींद', 'शांत झोप'], ['How often do you experience disturbed sleep?', 'आपकी नींद कितनी बार टूटती है या खराब होती है?', 'तुमची झोप किती वेळा मोडते किंवा बिघडते?'], ['Keep one fixed bedtime and put screens away an hour before it', 'सोने का एक निश्चित समय रखें और एक घंटा पहले स्क्रीन बंद करें', 'झोपेची एक ठरलेली वेळ ठेवा आणि तासभर आधी स्क्रीन बंद करा']],
  [1, ['Daily movement', 'रोज़ की गतिविधि', 'दररोजची हालचाल'], ['How often do you get 30 minutes of walking, yoga or exercise in a day?', 'दिन में 30 मिनट टहलना, योग या व्यायाम कितनी बार हो पाता है?', 'दिवसातून ३० मिनिटे चालणे, योग किंवा व्यायाम किती वेळा होतो?'], ['Walk for 10 minutes after two meals each day', 'रोज़ दो बार भोजन के बाद 10 मिनट टहलें', 'दररोज दोन वेळच्या जेवणानंतर १० मिनिटे चाला']],
  [1, ['Wholesome meals', 'पौष्टिक भोजन', 'पौष्टिक जेवण'], ['How often do your meals include fresh fruit, vegetables and whole grains?', 'आपके भोजन में ताज़े फल, सब्ज़ियाँ और साबुत अनाज कितनी बार होते हैं?', 'तुमच्या जेवणात ताजी फळे, भाज्या आणि पूर्ण धान्ये किती वेळा असतात?'], ['Fill half your plate with vegetables at one main meal', 'एक मुख्य भोजन में आधी थाली सब्ज़ियों से भरें', 'एका मुख्य जेवणात अर्धे ताट भाज्यांनी भरा']],
  [-1, ['Steady energy', 'स्थिर ऊर्जा', 'स्थिर ऊर्जा'], ['How often do you feel tired even after a full night of rest?', 'पूरी रात के आराम के बाद भी थकान कितनी बार महसूस होती है?', 'रात्रभर विश्रांती घेऊनही थकवा किती वेळा जाणवतो?'], ['Drink water on waking and get ten minutes of morning sunlight', 'जागने पर पानी पिएँ और सुबह दस मिनट धूप लें', 'उठल्यावर पाणी प्या आणि सकाळी दहा मिनिटे ऊन घ्या'], 1]] },

{ id: 'emotional', color: '#d9604f', sample: 55,
  name: ['Emotional', 'भावनात्मक', 'भावनिक'],
  goal: ['Develop Emotional Intelligence', 'भावनात्मक बुद्धिमत्ता विकसित करना', 'भावनिक बुद्धिमत्ता विकसित करणे'],
  guide: ['Practise naming a feeling before you respond to it. A short pause changes the whole conversation.', 'प्रतिक्रिया देने से पहले भावना को नाम देने का अभ्यास करें। छोटा-सा ठहराव पूरी बातचीत बदल देता है।', 'प्रतिसाद देण्यापूर्वी भावनेला नाव देण्याचा सराव करा. छोटासा विराम संपूर्ण संवाद बदलतो.'],
  care: ['A few unhurried minutes writing down how the day felt', 'दिन कैसा लगा, यह लिखने के लिए कुछ शांत मिनट', 'दिवस कसा वाटला हे लिहिण्यासाठी काही निवांत मिनिटे'],
  prog: ['Emotional balance workshop and a guided journal', 'भावनात्मक संतुलन कार्यशाला और मार्गदर्शित डायरी', 'भावनिक समतोल कार्यशाळा आणि मार्गदर्शित रोजनिशी'],
  q: [
  [1, ['Naming feelings', 'भावनाओं की पहचान', 'भावनांची ओळख'], ['How often can you name what you are feeling and why?', 'आप क्या महसूस कर रहे हैं और क्यों, यह कितनी बार समझ आता है?', 'तुम्हाला काय वाटते आहे आणि का, हे किती वेळा उमगते?'], ['Name one feeling and its cause every evening', 'हर शाम एक भावना और उसका कारण पहचानें', 'दररोज संध्याकाळी एक भावना आणि तिचे कारण ओळखा']],
  [-1, ['Calm responses', 'शांत प्रतिक्रिया', 'शांत प्रतिसाद'], ['How often do you react in anger and regret it later?', 'गुस्से में प्रतिक्रिया देकर बाद में पछतावा कितनी बार होता है?', 'रागात प्रतिक्रिया देऊन नंतर पश्चात्ताप किती वेळा होतो?'], ['Take five slow breaths before replying when upset', 'परेशान होने पर उत्तर देने से पहले पाँच धीमी साँसें लें', 'अस्वस्थ असताना उत्तर देण्यापूर्वी पाच संथ श्वास घ्या']],
  [1, ['Sharing openly', 'खुलकर बात करना', 'मनमोकळा संवाद'], ['How often do you share your feelings with someone you trust?', 'अपने किसी भरोसेमंद व्यक्ति से मन की बात कितनी बार होती है?', 'विश्वासातील व्यक्तीशी मनातले बोलणे किती वेळा होते?'], ['Have one honest ten-minute conversation this week', 'इस सप्ताह दस मिनट की एक सच्ची बातचीत करें', 'या आठवड्यात दहा मिनिटांचा एक मनमोकळा संवाद साधा']],
  [-1, ['Hopeful mood', 'आशावान मन', 'आशादायी मन'], ['How often do you feel low or hopeless for several days together?', 'लगातार कई दिनों तक उदासी या निराशा कितनी बार महसूस होती है?', 'सलग अनेक दिवस उदास किंवा निराश किती वेळा वाटते?'], ['Tell someone you trust how you have been feeling', 'किसी भरोसेमंद व्यक्ति को बताएँ कि आप कैसा महसूस कर रहे हैं', 'विश्वासातील व्यक्तीला तुम्हाला कसे वाटते ते सांगा'], 1]] },

{ id: 'mental', color: '#7a6fd0', sample: 60,
  name: ['Mental', 'मानसिक', 'मानसिक'],
  goal: ['Develop a Healthy Mind', 'स्वस्थ मन विकसित करना', 'निरोगी मन विकसित करणे'],
  guide: ['Protect small islands of quiet in the day. A rested mind focuses without force.', 'दिन में शांति के छोटे-छोटे पल सुरक्षित रखें। विश्राम पाया मन सहज एकाग्र होता है।', 'दिवसात शांततेचे छोटे क्षण जपा. विश्रांत मन सहज एकाग्र होते.'],
  care: ['Ten minutes of slow breathing in a quiet corner', 'शांत जगह पर दस मिनट धीमी साँसें', 'शांत जागी दहा मिनिटे संथ श्वसन'],
  prog: ['Meditation and breathwork programme', 'ध्यान और श्वास अभ्यास कार्यक्रम', 'ध्यान आणि श्वसन सराव कार्यक्रम'],
  q: [
  [-1, ['Freedom from worry', 'चिंता से मुक्ति', 'चिंतामुक्ती'], ['How often does worry make it hard to get through your day?', 'चिंता के कारण दिन के काम करना कितनी बार कठिन हो जाता है?', 'चिंतेमुळे दिवसभरातील कामे करणे किती वेळा अवघड होते?'], ['Set a 10-minute "worry time" and write concerns down', 'चिंताएँ लिखने के लिए रोज़ 10 मिनट तय करें', 'चिंता लिहून काढण्यासाठी दररोज १० मिनिटे ठरवा'], 1],
  [1, ['Clear focus', 'स्पष्ट एकाग्रता', 'स्पष्ट एकाग्रता'], ['How often can you stay focused on one task until it is finished?', 'एक काम पूरा होने तक उस पर ध्यान कितनी बार टिकता है?', 'एक काम पूर्ण होईपर्यंत लक्ष किती वेळा टिकते?'], ['Do one 25-minute task with the phone in another room', 'फ़ोन दूसरे कमरे में रखकर 25 मिनट एक ही काम करें', 'फोन दुसऱ्या खोलीत ठेवून २५ मिनिटे एकच काम करा']],
  [1, ['Quiet time', 'शांत समय', 'शांत वेळ'], ['How often do you take a real break to relax your mind?', 'मन को आराम देने के लिए सच्चा विराम कितनी बार मिलता है?', 'मनाला आराम देण्यासाठी खरा विराम किती वेळा मिळतो?'], ['Schedule two screen-free breaks of five minutes', 'पाँच-पाँच मिनट के दो स्क्रीन-मुक्त विराम तय करें', 'पाच मिनिटांचे दोन स्क्रीनमुक्त विराम ठरवा']],
  [-1, ['Balanced screen use', 'संतुलित स्क्रीन समय', 'संतुलित स्क्रीन वापर'], ['How often do you scroll on your phone longer than you intended?', 'फ़ोन पर तय समय से अधिक स्क्रॉल करना कितनी बार होता है?', 'फोनवर ठरवल्यापेक्षा जास्त वेळ स्क्रोल करणे किती वेळा होते?'], ['Keep the first 30 minutes of the morning phone-free', 'सुबह के पहले 30 मिनट फ़ोन से दूर रहें', 'सकाळची पहिली ३० मिनिटे फोनपासून दूर राहा']]] },

{ id: 'intellectual', color: '#d99a1c', sample: 80,
  name: ['Intellectual', 'बौद्धिक', 'बौद्धिक'],
  goal: ['Develop a Creative Mind', 'रचनात्मक मन विकसित करना', 'सर्जनशील मन विकसित करणे'],
  guide: ['Give curiosity a regular slot. Fifteen minutes of learning beats an occasional long session.', 'जिज्ञासा को नियमित समय दें। रोज़ पंद्रह मिनट सीखना कभी-कभार के लंबे सत्र से बेहतर है।', 'जिज्ञासेला नियमित वेळ द्या. रोज पंधरा मिनिटे शिकणे हे अधूनमधूनच्या लांब सत्रापेक्षा उत्तम.'],
  care: ['An evening with a book, music or a handmade project', 'किताब, संगीत या हस्तकला के साथ एक शाम', 'पुस्तक, संगीत किंवा हस्तकलेसोबत एक संध्याकाळ'],
  prog: ['Creative thinking workshop', 'रचनात्मक चिंतन कार्यशाला', 'सर्जनशील विचार कार्यशाळा'],
  q: [
  [1, ['Continuous learning', 'निरंतर सीखना', 'सतत शिकणे'], ['How often do you read or learn something new?', 'कुछ नया पढ़ना या सीखना कितनी बार होता है?', 'काहीतरी नवीन वाचणे किंवा शिकणे किती वेळा होते?'], ['Read ten pages every day', 'रोज़ दस पन्ने पढ़ें', 'दररोज दहा पाने वाचा']],
  [1, ['Creative practice', 'रचनात्मक अभ्यास', 'सर्जनशील सराव'], ['How often do you make time for a hobby or creative activity?', 'किसी शौक या रचनात्मक काम के लिए समय कितनी बार निकलता है?', 'छंद किंवा सर्जनशील कामासाठी वेळ किती वेळा निघतो?'], ['Block one hour a week for a hobby you enjoy', 'अपने पसंदीदा शौक के लिए सप्ताह में एक घंटा तय करें', 'आवडत्या छंदासाठी आठवड्यात एक तास राखून ठेवा']],
  [1, ['Open thinking', 'खुला चिंतन', 'खुले विचार'], ['How often do you consider views that differ from your own?', 'अपने से अलग विचारों पर सोचना कितनी बार होता है?', 'स्वतःपेक्षा वेगळ्या मतांचा विचार किती वेळा होतो?'], ['Ask one curious question before giving an opinion', 'राय देने से पहले एक जिज्ञासु प्रश्न पूछें', 'मत देण्यापूर्वी एक जिज्ञासू प्रश्न विचारा']],
  [-1, ['Engaged mind', 'सक्रिय मन', 'सक्रिय मन'], ['How often do you feel bored or mentally stuck?', 'ऊब या मानसिक ठहराव कितनी बार महसूस होता है?', 'कंटाळा किंवा मानसिक साचलेपणा किती वेळा जाणवतो?'], ['Try one small new thing each week', 'हर सप्ताह एक छोटी नई चीज़ आज़माएँ', 'दर आठवड्याला एक छोटी नवी गोष्ट करून पाहा']]] },

{ id: 'spiritual', color: '#b45cc0', sample: 75,
  name: ['Spiritual', 'आध्यात्मिक', 'आध्यात्मिक'],
  goal: ['Develop a Positive Mind', 'सकारात्मक मन विकसित करना', 'सकारात्मक मन विकसित करणे'],
  guide: ['Anchor the day with one still moment, in whatever form of prayer or reflection is yours.', 'प्रार्थना हो या चिंतन, अपने ढंग से दिन में एक शांत पल ज़रूर रखें।', 'प्रार्थना असो वा चिंतन, तुमच्या पद्धतीने दिवसात एक निश्चल क्षण ठेवा.'],
  care: ['Sitting in silence at sunrise or sunset', 'सूर्योदय या सूर्यास्त के समय मौन बैठना', 'सूर्योदय किंवा सूर्यास्ताला मौन बसणे'],
  prog: ['Mindfulness and gratitude circle', 'सजगता और कृतज्ञता समूह', 'सजगता आणि कृतज्ञता मंडळ'],
  q: [
  [1, ['Gratitude', 'कृतज्ञता', 'कृतज्ञता'], ['How often do you pause to feel grateful for what you have?', 'जो मिला है उसके लिए कृतज्ञता कितनी बार महसूस होती है?', 'जे लाभले आहे त्याबद्दल कृतज्ञता किती वेळा वाटते?'], ['Write three things you are grateful for each night', 'हर रात तीन बातें लिखें जिनके लिए आप कृतज्ञ हैं', 'दररोज रात्री कृतज्ञ वाटणाऱ्या तीन गोष्टी लिहा']],
  [1, ['Prayer or reflection', 'प्रार्थना या चिंतन', 'प्रार्थना किंवा चिंतन'], ['How often do you spend time in prayer, meditation or silence?', 'प्रार्थना, ध्यान या मौन में समय कितनी बार बीतता है?', 'प्रार्थना, ध्यान किंवा मौनात वेळ किती वेळा जातो?'], ['Sit in silence for five minutes after waking', 'जागने के बाद पाँच मिनट मौन बैठें', 'उठल्यावर पाच मिनिटे मौन बसा']],
  [1, ['Sense of purpose', 'जीवन का उद्देश्य', 'जीवनाचा हेतू'], ['How often does your life feel meaningful?', 'जीवन कितनी बार सार्थक लगता है?', 'जीवन किती वेळा अर्थपूर्ण वाटते?'], ['Write one line about what matters most to you today', 'आज आपके लिए सबसे महत्वपूर्ण क्या है, एक पंक्ति लिखें', 'आज तुमच्यासाठी सर्वात महत्त्वाचे काय, एक ओळ लिहा']],
  [-1, ['Positive outlook', 'सकारात्मक दृष्टि', 'सकारात्मक दृष्टी'], ['How often do negative thoughts take over your day?', 'नकारात्मक विचार दिन पर कितनी बार हावी हो जाते हैं?', 'नकारात्मक विचार दिवसावर किती वेळा ताबा मिळवतात?'], ['Answer one negative thought with a kinder, truer one', 'एक नकारात्मक विचार के बदले एक दयालु और सच्चा विचार चुनें', 'एका नकारात्मक विचाराऐवजी एक प्रेमळ, खरा विचार निवडा']]] },

{ id: 'social', color: '#e27c3c', sample: 85,
  name: ['Social', 'सामाजिक', 'सामाजिक'],
  goal: ['Develop Humanity', 'मानवता विकसित करना', 'मानवता विकसित करणे'],
  guide: ['Choose depth over number. One warm connection kept regularly supports everything else.', 'संख्या से अधिक गहराई चुनें। नियमित रूप से निभाया एक स्नेही रिश्ता सबको सहारा देता है।', 'संख्येपेक्षा खोली निवडा. नियमित जपलेले एक आपुलकीचे नाते सगळ्याला आधार देते.'],
  care: ['A shared meal without phones', 'बिना फ़ोन के साथ बैठकर भोजन', 'फोनशिवाय एकत्र जेवण'],
  prog: ['Community wellness meet-ups', 'सामुदायिक वेलनेस मिलन', 'सामुदायिक वेलनेस मेळावे'],
  q: [
  [1, ['Quality time', 'साथ बिताया समय', 'एकत्र वेळ'], ['How often do you spend unhurried time with family or friends?', 'परिवार या मित्रों के साथ फुर्सत का समय कितनी बार बीतता है?', 'कुटुंब किंवा मित्रांसोबत निवांत वेळ किती वेळा जातो?'], ['Share one phone-free meal a day', 'दिन में एक भोजन बिना फ़ोन के साथ करें', 'दिवसातून एक जेवण फोनशिवाय एकत्र करा']],
  [1, ['Helping others', 'दूसरों की मदद', 'इतरांना मदत'], ['How often do you help someone without expecting anything back?', 'बिना किसी अपेक्षा के मदद करना कितनी बार होता है?', 'कोणतीही अपेक्षा न ठेवता मदत करणे किती वेळा होते?'], ['Do one small act of kindness daily', 'रोज़ एक छोटा नेक काम करें', 'दररोज एक छोटे सत्कृत्य करा']],
  [1, ['Listening well', 'ध्यान से सुनना', 'लक्षपूर्वक ऐकणे'], ['How often do you listen fully before you respond?', 'उत्तर देने से पहले पूरी बात सुनना कितनी बार होता है?', 'उत्तर देण्यापूर्वी पूर्ण ऐकून घेणे किती वेळा होते?'], ['Let the other person finish, then wait two seconds', 'सामने वाले की बात पूरी होने दें, फिर दो क्षण रुकें', 'समोरच्याचे बोलणे पूर्ण होऊ द्या, मग दोन क्षण थांबा']],
  [-1, ['Feeling connected', 'जुड़ाव का एहसास', 'जोडलेपणाची भावना'], ['How often do you feel lonely?', 'अकेलापन कितनी बार महसूस होता है?', 'एकटेपणा किती वेळा जाणवतो?'], ['Call one person you miss this week', 'इस सप्ताह किसी एक प्रियजन को फ़ोन करें', 'या आठवड्यात आठवण येणाऱ्या एका व्यक्तीला फोन करा']]] },

{ id: 'occupational', color: '#2b93a3', sample: 70,
  name: ['Occupational', 'व्यावसायिक', 'व्यावसायिक'],
  goal: ['Develop a Serving Habit', 'सेवा की आदत विकसित करना', 'सेवेची सवय विकसित करणे'],
  guide: ['Connect each day\'s work to someone it helps, and let the working day have a clear end.', 'हर दिन के काम को उस व्यक्ति से जोड़ें जिसकी वह मदद करता है, और काम का समय स्पष्ट रूप से समाप्त करें।', 'दररोजचे काम ज्याला उपयोगी पडते त्या व्यक्तीशी जोडा आणि कामाचा दिवस स्पष्टपणे संपवा.'],
  care: ['Stretching neck, shoulders and wrists between tasks', 'कामों के बीच गर्दन, कंधे और कलाई का खिंचाव', 'कामांच्या मध्ये मान, खांदे आणि मनगटांचे ताण व्यायाम'],
  prog: ['Workplace posture and stress-relief training', 'कार्यस्थल मुद्रा और तनाव-मुक्ति प्रशिक्षण', 'कार्यस्थळ शरीरस्थिती आणि ताणमुक्ती प्रशिक्षण'],
  q: [
  [1, ['Work satisfaction', 'काम से संतोष', 'कामाचे समाधान'], ['How often does your daily work, paid or at home, feel satisfying?', 'नौकरी हो या घर, रोज़ का काम कितनी बार संतोष देता है?', 'नोकरी असो वा घर, रोजचे काम किती वेळा समाधान देते?'], ['Note one thing you did well at the end of the day', 'दिन के अंत में एक अच्छा किया हुआ काम लिखें', 'दिवसाअखेर चांगले केलेले एक काम लिहा']],
  [1, ['Work-life balance', 'काम और जीवन का संतुलन', 'काम-जीवन समतोल'], ['How often do you finish work in time for rest and family?', 'आराम और परिवार के लिए काम समय पर कितनी बार खत्म होता है?', 'विश्रांती आणि कुटुंबासाठी काम वेळेत किती वेळा संपते?'], ['Choose a finishing time and keep it three days a week', 'काम खत्म करने का समय तय करें और सप्ताह में तीन दिन निभाएँ', 'काम संपवण्याची वेळ ठरवा आणि आठवड्यात तीन दिवस पाळा']],
  [1, ['Serving through work', 'काम से सेवा', 'कामातून सेवा'], ['How often do you feel your work is of service to others?', 'आपका काम दूसरों की सेवा कर रहा है, ऐसा कितनी बार लगता है?', 'तुमचे काम इतरांची सेवा करते असे किती वेळा वाटते?'], ['Offer a skill of yours to someone once a month', 'महीने में एक बार अपना कौशल किसी के काम लाएँ', 'महिन्यातून एकदा तुमचे कौशल्य कुणाच्या उपयोगी आणा']],
  [-1, ['Manageable pressure', 'संभलने योग्य दबाव', 'पेलवणारा ताण'], ['How often does work leave you completely drained?', 'काम के बाद पूरी तरह थककर चूर होना कितनी बार होता है?', 'कामानंतर पूर्णपणे गळून जाणे किती वेळा होते?'], ['Take a five-minute stretch break every two hours', 'हर दो घंटे में पाँच मिनट का स्ट्रेच विराम लें', 'दर दोन तासांनी पाच मिनिटांचा स्ट्रेच विराम घ्या']]] },

{ id: 'financial', color: '#3f78c4', sample: 60,
  name: ['Financial', 'आर्थिक', 'आर्थिक'],
  goal: ['Develop Self-Respect', 'आत्म-सम्मान विकसित करना', 'आत्मसन्मान विकसित करणे'],
  guide: ['Look at your money kindly and regularly. Clarity lowers stress before the numbers change.', 'अपने पैसों को नियमित और सहज भाव से देखें। आँकड़े बदलने से पहले ही स्पष्टता तनाव घटाती है।', 'तुमच्या पैशांकडे नियमित आणि सहजतेने पाहा. आकडे बदलण्याआधीच स्पष्टता ताण कमी करते.'],
  care: ['A calm weekly money review over tea', 'चाय के साथ साप्ताहिक खर्च की शांत समीक्षा', 'चहासोबत आठवड्याच्या खर्चाचा शांत आढावा'],
  prog: ['Household budgeting workshop', 'घरेलू बजट कार्यशाला', 'घरगुती अंदाजपत्रक कार्यशाळा'],
  q: [
  [1, ['Tracking spending', 'खर्च पर नज़र', 'खर्चावर लक्ष'], ['How often do you keep track of what you spend?', 'अपने खर्च का हिसाब कितनी बार रखा जाता है?', 'खर्चाचा हिशोब किती वेळा ठेवला जातो?'], ['Write down every expense for seven days', 'सात दिन तक हर खर्च लिखें', 'सात दिवस प्रत्येक खर्च लिहून ठेवा']],
  [1, ['Regular saving', 'नियमित बचत', 'नियमित बचत'], ['How often do you save some part of your income?', 'आय का कुछ हिस्सा कितनी बार बचता है?', 'उत्पन्नाचा काही भाग किती वेळा शिल्लक राहतो?'], ['Set aside a small fixed amount on the day you are paid', 'आय मिलते ही एक छोटी निश्चित राशि अलग रखें', 'उत्पन्न मिळताच एक छोटी ठरावीक रक्कम बाजूला ठेवा']],
  [-1, ['Peace about money', 'पैसों को लेकर शांति', 'पैशाबाबत शांतता'], ['How often do money worries affect your sleep or mood?', 'पैसों की चिंता नींद या मन पर कितनी बार असर करती है?', 'पैशाची चिंता झोप किंवा मनःस्थितीवर किती वेळा परिणाम करते?'], ['List what you owe and earn on one simple page', 'आय और देनदारी एक सरल पन्ने पर लिखें', 'उत्पन्न आणि देणी एका साध्या पानावर लिहा']],
  [-1, ['Mindful buying', 'सोच-समझकर खरीद', 'विचारपूर्वक खरेदी'], ['How often do you buy things you did not plan to?', 'बिना योजना की खरीदारी कितनी बार होती है?', 'न ठरवलेली खरेदी किती वेळा होते?'], ['Wait 24 hours before any unplanned purchase', 'बिना योजना की खरीद से पहले 24 घंटे रुकें', 'न ठरवलेल्या खरेदीपूर्वी २४ तास थांबा']]] },

{ id: 'environmental', color: '#2f9c70', sample: 80,
  name: ['Environmental', 'पर्यावरणीय', 'पर्यावरणीय'],
  goal: ['Develop an Abundance Mindset Towards the Universe', 'सृष्टि के प्रति समृद्धि की सोच विकसित करना', 'विश्वाप्रती समृद्धीची मानसिकता विकसित करणे'],
  guide: ['Bring nature closer to your routine, and treat what you use as something received.', 'प्रकृति को अपनी दिनचर्या के करीब लाएँ और हर उपयोग की वस्तु को उपहार मानें।', 'निसर्ग दिनचर्येच्या जवळ आणा आणि वापरत असलेल्या गोष्टींना देणगी माना.'],
  care: ['Time with plants, soil or trees', 'पौधों, मिट्टी या पेड़ों के साथ समय', 'झाडे, माती किंवा वृक्षांसोबत वेळ'],
  prog: ['Nature walk and home-garden sessions', 'प्रकृति भ्रमण और गृह-बागवानी सत्र', 'निसर्ग भ्रमंती आणि घरगुती बागकाम सत्रे'],
  q: [
  [1, ['Time in nature', 'प्रकृति में समय', 'निसर्गात वेळ'], ['How often do you spend time outdoors in nature?', 'प्रकृति के बीच खुले में समय कितनी बार बीतता है?', 'निसर्गात मोकळ्या हवेत वेळ किती वेळा जातो?'], ['Spend 15 minutes near trees three times a week', 'सप्ताह में तीन बार 15 मिनट पेड़ों के पास बिताएँ', 'आठवड्यातून तीनदा १५ मिनिटे झाडांजवळ घालवा']],
  [1, ['Clean surroundings', 'स्वच्छ परिवेश', 'स्वच्छ परिसर'], ['How often is your home or workspace clean, airy and calm?', 'घर या कार्यस्थल कितनी बार साफ़, हवादार और शांत रहता है?', 'घर किंवा कामाची जागा किती वेळा स्वच्छ, हवेशीर आणि शांत असते?'], ['Open the windows and clear one surface each morning', 'हर सुबह खिड़कियाँ खोलें और एक जगह साफ़ करें', 'दररोज सकाळी खिडक्या उघडा आणि एक जागा आवरा']],
  [1, ['Saving resources', 'संसाधनों की बचत', 'संसाधनांची बचत'], ['How often do you take care not to waste water, food or power?', 'पानी, भोजन और बिजली बचाने का ध्यान कितनी बार रहता है?', 'पाणी, अन्न आणि वीज वाया न घालवण्याची काळजी किती वेळा घेतली जाते?'], ['Pick one: no food waste, shorter showers or lights off', 'एक चुनें: भोजन न फेंकना, कम पानी से नहाना या बत्ती बंद रखना', 'एक निवडा: अन्न वाया न घालवणे, कमी पाण्यात अंघोळ किंवा दिवे बंद']],
  [-1, ['Sense of enough', 'पर्याप्तता का भाव', 'पुरेसेपणाची भावना'], ['How often do you feel that what you have is never enough?', 'जो है वह कभी पर्याप्त नहीं, ऐसा कितनी बार लगता है?', 'जे आहे ते कधीच पुरेसे नाही असे किती वेळा वाटते?'], ['Give away one useful thing you no longer need', 'एक उपयोगी वस्तु दान करें जिसकी अब ज़रूरत नहीं', 'आता गरज नसलेली एक उपयुक्त वस्तू दान करा']]] },
];

const EXTRAS = [
{ id: 'women', color: '#c2557f',
  name: ["Women's Health", 'महिला स्वास्थ्य', 'महिला आरोग्य'],
  goal: ['Energy, cycle comfort, nutrition and routine check-ups at every life stage', 'जीवन के हर पड़ाव पर ऊर्जा, मासिक सहजता, पोषण और नियमित जाँच', 'आयुष्याच्या प्रत्येक टप्प्यावर ऊर्जा, मासिक पाळीतील सहजता, पोषण आणि नियमित तपासणी'],
  guide: ['Make your own check-ups and rest as fixed as everyone else\'s appointments.', 'अपनी जाँच और आराम को भी उतना ही निश्चित रखें जितना दूसरों का।', 'तुमची तपासणी आणि विश्रांतीही इतरांइतकीच निश्चित ठेवा.'],
  care: ['A warm compress and an early night when your body asks for it', 'शरीर को ज़रूरत हो तब गर्म सेंक और जल्दी सोना', 'शरीराला गरज असेल तेव्हा गरम शेक आणि लवकर झोप'],
  prog: ["Women's wellness circle with a qualified practitioner", 'योग्य विशेषज्ञ के साथ महिला वेलनेस समूह', 'पात्र तज्ज्ञांसोबत महिला वेलनेस मंडळ'],
  q: [
  [-1, ['Comfort from pain', 'दर्द से राहत', 'वेदनांपासून आराम'], ['How often does pelvic, period or back pain interrupt your day?', 'पेट के निचले हिस्से, माहवारी या पीठ का दर्द दिनचर्या में कितनी बार बाधा डालता है?', 'ओटीपोट, पाळी किंवा पाठदुखी दिनचर्येत किती वेळा अडथळा आणते?'], ['Note when pain appears and share the pattern with a doctor', 'दर्द कब होता है, लिखें और डॉक्टर को बताएँ', 'वेदना कधी होतात ते लिहा आणि डॉक्टरांना सांगा'], 1],
  [1, ['Iron and calcium foods', 'आयरन और कैल्शियम आहार', 'लोह आणि कॅल्शियमयुक्त आहार'], ['How often do you eat iron and calcium rich foods such as greens, pulses, sesame or dairy?', 'हरी सब्ज़ियाँ, दालें, तिल या दूध जैसे आयरन-कैल्शियम वाले आहार कितनी बार लेती हैं?', 'पालेभाज्या, डाळी, तीळ किंवा दूध असा लोह-कॅल्शियमयुक्त आहार किती वेळा घेता?'], ['Add greens, pulses or sesame to one meal daily', 'रोज़ एक भोजन में हरी सब्ज़ी, दाल या तिल जोड़ें', 'दररोज एका जेवणात पालेभाजी, डाळ किंवा तीळ घ्या']],
  [1, ['Regular check-ups', 'नियमित जाँच', 'नियमित तपासणी'], ['How often do you keep up with recommended health check-ups?', 'सुझाई गई स्वास्थ्य जाँच समय पर कितनी बार होती है?', 'सुचवलेल्या आरोग्य तपासण्या वेळेवर किती वेळा होतात?'], ['Book the check-up you have been postponing', 'जो जाँच टल रही है, उसे आज तय करें', 'पुढे ढकललेली तपासणी आजच ठरवा']],
  [1, ['Time for yourself', 'अपने लिए समय', 'स्वतःसाठी वेळ'], ['How often do you get rest without feeling guilty?', 'बिना अपराधबोध के आराम कितनी बार मिलता है?', 'अपराधी न वाटता विश्रांती किती वेळा मिळते?'], ['Claim 20 minutes a day that belong only to you', 'दिन के 20 मिनट केवल अपने लिए रखें', 'दिवसातील २० मिनिटे फक्त स्वतःसाठी ठेवा']],
  [-1, ['Comfort through hormonal change', 'हार्मोनल बदलाव में सहजता', 'हार्मोनल बदलांत सहजता'], ['How often do hot flushes, mood swings or irregular cycles trouble you?', 'अचानक गर्मी लगना, मूड बदलना या अनियमित चक्र कितनी बार परेशान करते हैं?', 'अचानक उष्णता, मनःस्थितीतील चढउतार किंवा अनियमित पाळी किती वेळा त्रास देते?'], ['Track your cycle or symptoms for one month', 'एक महीने तक चक्र या लक्षण दर्ज करें', 'एक महिना पाळी किंवा लक्षणांची नोंद ठेवा'], 1]] },
{ id: 'senior', color: '#5f7fa8',
  name: ["Senior Citizens' Health", 'वरिष्ठ नागरिक स्वास्थ्य', 'ज्येष्ठ नागरिक आरोग्य'],
  goal: ['Balance, mobility, memory, medicines and companionship after sixty', 'साठ के बाद संतुलन, गतिशीलता, स्मृति, दवाएँ और साथ', 'साठीनंतर तोल, हालचाल, स्मरणशक्ती, औषधे आणि सोबत'],
  guide: ['Keep the home safe, the joints moving and the company regular.', 'घर को सुरक्षित, जोड़ों को सक्रिय और मेल-जोल को नियमित रखें।', 'घर सुरक्षित, सांधे हलते आणि भेटीगाठी नियमित ठेवा.'],
  care: ['Gentle hand and foot pressing while seated', 'बैठकर हाथ-पैर का हल्का दबाव', 'बसून हात-पायांना हलका दाब'],
  prog: ['Chair yoga and supervised gentle acupressure', 'कुर्सी योग और निगरानी में हल्का एक्यूप्रेशर', 'खुर्ची योग आणि देखरेखीखाली हलके अ‍ॅक्युप्रेशर'],
  q: [
  [-1, ['Steady balance', 'स्थिर संतुलन', 'स्थिर तोल'], ['How often do you feel dizzy or unsteady while walking?', 'चलते समय चक्कर या अस्थिरता कितनी बार महसूस होती है?', 'चालताना चक्कर किंवा तोल जाणे किती वेळा जाणवते?'], ['Clear loose rugs and keep a night light on', 'ढीली दरियाँ हटाएँ और रात में हल्की बत्ती रखें', 'सैल गालिचे काढा आणि रात्री मंद दिवा ठेवा'], 1],
  [-1, ['Joint comfort', 'जोड़ों का आराम', 'सांध्यांचा आराम'], ['How often does joint pain or stiffness limit your movement?', 'जोड़ों का दर्द या अकड़न चलने-फिरने में कितनी बार रुकावट डालती है?', 'सांधेदुखी किंवा ताठरपणा हालचालीत किती वेळा अडथळा आणतो?'], ['Do ten gentle seated joint rotations morning and evening', 'सुबह-शाम बैठकर दस हल्के जोड़ व्यायाम करें', 'सकाळ-संध्याकाळ बसून दहा हलके सांध्यांचे व्यायाम करा'], 1],
  [1, ['Medicines on time', 'समय पर दवाएँ', 'वेळेवर औषधे'], ['How often do you take your medicines on time, as prescribed?', 'बताई गई दवाएँ समय पर कितनी बार ली जाती हैं?', 'सांगितलेली औषधे वेळेवर किती वेळा घेतली जातात?'], ['Use a weekly pill box and one daily reminder', 'साप्ताहिक दवा-डिब्बा और रोज़ एक रिमाइंडर रखें', 'साप्ताहिक औषधपेटी आणि दररोज एक आठवण ठेवा']],
  [1, ['Active memory', 'सक्रिय स्मृति', 'सक्रिय स्मरणशक्ती'], ['How often do you play, read or do puzzles to keep your mind active?', 'मन सक्रिय रखने के लिए खेल, पढ़ना या पहेलियाँ कितनी बार होती हैं?', 'मन सक्रिय ठेवण्यासाठी खेळ, वाचन किंवा कोडी किती वेळा होतात?'], ['Do one puzzle or tell one old story each day', 'रोज़ एक पहेली हल करें या एक पुरानी कहानी सुनाएँ', 'दररोज एक कोडे सोडवा किंवा एक जुनी गोष्ट सांगा']],
  [1, ['Companionship', 'साथ और मेल-जोल', 'सोबत आणि भेटीगाठी'], ['How often do you talk or meet with people you enjoy?', 'मनपसंद लोगों से बातचीत या मुलाक़ात कितनी बार होती है?', 'आवडत्या लोकांशी गप्पा किंवा भेट किती वेळा होते?'], ['Fix a daily phone call or walk with a companion', 'किसी साथी के साथ रोज़ फ़ोन या टहलना तय करें', 'सोबत्याबरोबर दररोज फोन किंवा फेरफटका ठरवा']]] },
];
const ALL = [...DIMENSIONS, ...EXTRAS];
const byId = id => ALL.find(d => d.id === id);
