'use strict';
/* Saraty extra data: ingredients (per 100 g, USDA SR Legacy approx.), recipes, restaurant menus, meal-plan pools.
   Strings are [arabic, english]. */
const ING100={
rice:[['رز أبيض (نيّ)','White rice (raw)'],365,7.1,80,0.7],
lentil:[['عدس (نيّ)','Lentils (raw)'],352,24.6,63,1.1],
macaroni:[['مكرونة (نيّة)','Pasta (raw)'],371,13,74.7,1.5],
vermicelli:[['شعرية (نيّة)','Vermicelli (raw)'],371,13,74.7,1.5],
chickpea:[['حمص (ناشف)','Chickpeas (dry)'],378,20.5,63,6],
fava:[['فول ناشف','Dried fava beans'],341,26,58,1.5],
oil:[['زيت','Cooking oil'],884,0,0,100],
ghee:[['سمنة','Ghee'],876,0.3,0,99],
butter:[['زبدة','Butter'],717,0.9,0.1,81],
onion:[['بصل','Onion'],40,1.1,9.3,0.1],
garlic:[['توم','Garlic'],149,6.4,33,0.5],
tomato:[['طماطم','Tomato'],18,0.9,3.9,0.2],
tsauce:[['صلصة طماطم','Tomato sauce'],29,1.3,6.7,0.2],
tpaste:[['معجون طماطم','Tomato paste'],82,4.3,19,0.5],
potato:[['بطاطس','Potato'],77,2,17,0.1],
eggplant:[['باذنجان','Eggplant'],25,1,6,0.2],
zucchini:[['كوسة','Zucchini'],17,1.2,3.1,0.3],
okra:[['بامية','Okra'],33,1.9,7.5,0.2],
carrot:[['جزر','Carrot'],41,0.9,9.6,0.2],
pepper:[['فلفل رومي','Bell pepper'],26,1,6,0.3],
cabbage:[['كرنب','Cabbage'],25,1.3,5.8,0.1],
molo:[['ملوخية خضرا','Fresh molokhia leaves'],34,4.6,5.8,0.2],
herbs:[['بقدونس وشبت','Parsley and dill'],36,3,6.3,0.8],
chicken:[['فراخ بالجلد','Chicken with skin'],215,18.6,0,15.1],
beefcube:[['لحمة مقطعة','Beef cubes'],170,20,0,10],
beefmince:[['لحمة مفرومة','Minced beef'],215,18.6,0,15],
egg:[['بيض','Eggs'],143,12.6,0.7,9.5],
milk:[['لبن كامل الدسم','Whole milk'],61,3.2,4.8,3.3],
yogurt:[['زبادي','Yogurt'],61,3.5,4.7,3.3],
cheese:[['جبنة بيضاء','White cheese'],264,14,4,21],
flour:[['دقيق','Flour'],364,10,76,1],
sugar:[['سكر','Sugar'],387,0,100,0],
bread:[['عيش بلدي','Baladi bread'],275,9,56,1.2],
tilapia:[['سمك بلطي','Tilapia'],96,20,0,1.7],
lemon:[['عصير ليمون','Lemon juice'],22,0.4,6.9,0.2],
bulgur:[['برغل','Bulgur'],342,12,76,1.3],
semolina:[['سميد','Semolina'],360,13,73,1.1],
coconut:[['جوز هند','Coconut'],660,6.9,24,65],
cream:[['قشطة / كريمة','Cream'],340,2.1,2.8,36],
walnut:[['مكسرات','Mixed nuts'],620,15,14,60],
pastry:[['عجينة فطير','Puff pastry'],558,7,45,38],
liver:[['كبدة','Liver'],135,20.4,3.9,3.6],
cstarch:[['نشا','Cornstarch'],381,0.3,91,0.1],
ysplit:[['عدس أصفر','Split lentils'],353,24,60,1.1]
};
const RECIPES=[
{id:'koshari',n:['كشري','Koshari'],sv:6,t:75,ing:[['rice',200],['lentil',100],['macaroni',150],['chickpea',60],['onion',250],['oil',90],['tsauce',400],['garlic',20]],
 st:[['اسلق العدس والحمص، واطبخ الرز والمكرونة كل واحد لوحده.','Boil the lentils and chickpeas. Cook the rice and pasta separately.'],['شرّح البصل وحمّره في الزيت لحد ما يبقى دهبي ومقرمش.','Slice the onions and fry in oil until golden and crisp.'],['اعمل الدقة: سوّي التوم في شوية زيت وضيف الصلصة وسيبها تتسبك.','Make the sauce: sauté garlic in a little oil, add tomato sauce and simmer.'],['اطبق الرز والعدس والمكرونة، وفوقهم الصلصة والبصل المحمر.','Layer rice, lentils and pasta, then top with sauce and fried onions.']]},
{id:'molokhia',n:['ملوخية بالفراخ مع رز','Molokhia with chicken and rice'],sv:4,t:70,ing:[['molo',400],['chicken',800],['garlic',30],['ghee',30],['rice',240]],
 st:[['اسلق الفراخ مع بصلة وورقتين لورا، وصفّيها واحتفظ بالشوربة.','Boil the chicken with an onion and bay leaves. Drain and keep the stock.'],['سخّن شوربة الفراخ وضيف الملوخية وقلّب من غير ما تغلي جامد.','Heat the stock, add the molokhia and stir without letting it boil hard.'],['حمّر التوم في السمنة وضيفه على الملوخية (التقلية).','Fry the garlic in ghee and pour it over the molokhia.'],['حمّر الفراخ في الفرن أو المقلاة، واطبخ الرز، وقدّمهم مع بعض.','Brown the chicken in the oven or a pan, cook the rice and serve together.']]},
{id:'mahshi_kromb',n:['محشي كرنب','Stuffed cabbage'],sv:4,t:100,ing:[['cabbage',500],['rice',150],['tomato',200],['onion',100],['herbs',40],['oil',60]],
 st:[['سلق ورق الكرنب لحد ما يلين وافصله ورقة ورقة.','Blanch the cabbage until soft and separate the leaves.'],['اخلط الرز مع الطماطم والبصل والخضرة والزيت والتوابل.','Mix rice with tomato, onion, herbs, oil and spices.'],['لف الحشو في الورق وصفه في حلة.','Roll the filling in the leaves and pack them in a pot.'],['غطيه بالمية والصلصة واطبخه على نار هادية ساعة تقريبًا.','Cover with water and sauce and cook on low heat for about an hour.']]},
{id:'okra_meat',n:['بامية باللحمة','Okra with meat'],sv:4,t:60,ing:[['okra',600],['beefcube',400],['onion',100],['tpaste',60],['garlic',20],['oil',40]],
 st:[['سوّي اللحمة مع البصل في حلة لحد ما تتحمر واسلقها لحد ما تستوي.','Brown the meat with onion in a pot, then simmer until tender.'],['شوّح البامية في الزيت شوية على جنب.','Lightly fry the okra in oil separately.'],['اعمل التقلية بالتوم والمعجون وضيفها مع البامية للحمة.','Fry garlic and tomato paste, add with the okra to the meat.'],['سيبها تستوي على نار هادية ٢٥ دقيقة.','Simmer on low heat for 25 minutes.']]},
{id:'fatta',n:['فتة باللحمة','Fatta with meat'],sv:6,t:120,ing:[['rice',300],['beefcube',800],['bread',200],['tsauce',300],['garlic',40],['ghee',50]],
 st:[['اسلق اللحمة لحد ما تستوي واحتفظ بالشوربة.','Boil the meat until tender and keep the stock.'],['حمّص العيش في الفرن لحد ما ينشف واطبخ الرز.','Toast the bread in the oven until dry and cook the rice.'],['حمّر التوم في السمنة وضيف الصلصة والخل واتسبّك.','Fry garlic in ghee, add tomato sauce and vinegar and simmer.'],['رصّ العيش فالرز واغرفه بشوية شوربة وفوقه الصلصة واللحمة.','Layer bread, then rice, moisten with stock, top with sauce and meat.']]},
{id:'bechamel',n:['مكرونة بالبشاميل','Macaroni bechamel'],sv:6,t:90,ing:[['macaroni',500],['beefmince',400],['onion',150],['milk',750],['flour',70],['butter',60],['tsauce',150],['egg',100],['cheese',100],['oil',30]],
 st:[['اسلق المكرونة ونشّفها، وسوّي اللحمة المفرومة مع البصل والصلصة.','Boil and drain the pasta. Cook the minced meat with onion and tomato sauce.'],['اعمل البشاميل: دوّب الزبدة وضيف الدقيق ثم اللبن وقلّب لحد ما يتخن، واخلط البيض.','Make the bechamel: melt butter, stir in flour, add milk until thick, then mix in the eggs.'],['حط نص المكرونة في صينية وفوقها اللحمة ثم باقي المكرونة.','Put half the pasta in a tray, then the meat, then the rest of the pasta.'],['صب البشاميل وحط الجبنة وادخلها الفرن لحد ما وشها يحمر.','Pour the bechamel, add cheese and bake until golden on top.']]},
{id:'taameya',n:['طعمية','Ta\'ameya'],sv:4,t:45,ing:[['fava',400],['herbs',100],['onion',100],['garlic',30],['oil',60]],
 st:[['انقع الفول المقشر ٨ ساعات وصفّيه.','Soak the peeled fava beans for 8 hours and drain.'],['اطحنه مع الخضرة والبصل والتوم والكمون والكسبرة.','Grind with herbs, onion, garlic, cumin and coriander.'],['شكّلها أقراص وحمّرها في زيت سخن.','Shape into discs and fry in hot oil.'],['الزيت المحسوب هنا هو اللي بتمتصه تقريبًا (حوالي ١٥٪).','The oil counted here is roughly what it absorbs (about 15%).']]},
{id:'ful',n:['فول مدمس','Ful medames'],sv:4,t:30,ing:[['fava',300],['oil',40],['lemon',30],['tomato',100]],
 st:[['اسلق الفول مع الكمون لحد ما يستوي (أو استخدم الفول المطبوخ).','Cook the beans with cumin until soft, or use ready-cooked beans.'],['هرّسه حبة حبة وضيف الزيت والليمون والملح.','Lightly mash and add oil, lemon and salt.'],['قدّمه بالطماطم والخضرة.','Serve with chopped tomato and herbs.']]},
{id:'lentil_soup',n:['شوربة عدس','Lentil soup'],sv:4,t:35,ing:[['ysplit',250],['onion',100],['carrot',100],['oil',20]],
 st:[['شوّح البصل والجزر في الزيت.','Sauté the onion and carrot in oil.'],['ضيف العدس وكمون وملح و٦ أكواب مية.','Add lentils, cumin, salt and about 6 cups of water.'],['سيبها تستوي ٢٥ دقيقة ثم اخلطها بالخلاط.','Simmer 25 minutes, then blend until smooth.']]},
{id:'mujaddara',n:['مجدرة','Mujaddara'],sv:4,t:50,ing:[['lentil',200],['rice',200],['onion',350],['oil',80]],
 st:[['اسلق العدس نصف سلقة.','Half-cook the lentils in water.'],['حمّر نص البصل في الزيت لحد ما يبقى دهبي.','Fry half of the onions in oil until golden.'],['ضيف الرز للعدس مع مية الاستواء واطبخ على نار هادية.','Add the rice to the lentils with enough water and cook on low heat.'],['قدّمها بالبصل المحمر فوقها.','Serve topped with the fried onions.']]},
{id:'rice_vermicelli',n:['رز بالشعرية','Rice with vermicelli'],sv:4,t:30,ing:[['rice',300],['vermicelli',60],['ghee',40]],
 st:[['حمّر الشعرية في السمنة لحد ما تبقى بنية.','Brown the vermicelli in ghee.'],['ضيف الرز المغسول وقلّب دقيقة.','Add the washed rice and stir for a minute.'],['ضيف مية سخنة وملح وسيبه يستوي على نار هادية.','Add hot water and salt and cook on low heat until done.']]},
{id:'moussaka',n:['مسقعة','Moussaka'],sv:4,t:55,ing:[['eggplant',800],['tsauce',400],['pepper',100],['onion',100],['garlic',20],['oil',100]],
 st:[['شرّح الباذنجان وحمّره في زيت قليل.','Slice the eggplant and brown in a little oil.'],['حمّر البصل والتوم والفلفل وضيف الصلصة.','Fry onion, garlic and pepper, add the tomato sauce.'],['ضيف الباذنجان وسيبها تتسبك ٢٠ دقيقة.','Add the eggplant and simmer for 20 minutes.']]},
{id:'kofta',n:['كفتة مشوية','Grilled kofta'],sv:4,t:30,ing:[['beefmince',600],['onion',100],['herbs',30]],
 st:[['اخلط اللحمة مع البصل المبشور والبقدونس والتوابل.','Mix the meat with grated onion, parsley and spices.'],['شكّلها على أسياخ.','Shape onto skewers.'],['اشويها على الفحم أو في الجريل ٨ دقائق من كل ناحية.','Grill on charcoal or a grill pan, about 8 minutes per side.']]},
{id:'oven_chicken',n:['فراخ بالفرن مع بطاطس','Oven chicken with potatoes'],sv:4,t:75,ing:[['chicken',1000],['potato',600],['oil',40],['lemon',30]],
 st:[['تبّل الفراخ بالليمون والتوم والتوابل ساعة.','Marinate the chicken in lemon, garlic and spices for an hour.'],['رصها في صينية مع البطاطس المقطعة ورشّ الزيت.','Place in a tray with cut potatoes and drizzle with oil.'],['ادخلها فرن ٢٠٠° لحد ما تتحمر، حوالي ٥٥ دقيقة.','Bake at 200°C until golden, about 55 minutes.']]},
{id:'grilled_fish',n:['سمك بلطي مشوي','Grilled tilapia'],sv:4,t:35,ing:[['tilapia',800],['lemon',30],['oil',20],['tomato',150]],
 st:[['تبّل السمك بالليمون والتوم والكمون.','Season the fish with lemon, garlic and cumin.'],['حط شرايح الطماطم في الصينية والسمك فوقها.','Lay tomato slices in a tray and the fish on top.'],['اشويه في الفرن أو على الجريل ٢٠ دقيقة.','Grill or bake for 20 minutes.']]},
{id:'om_ali',n:['أم علي','Om Ali'],sv:6,t:35,ing:[['pastry',200],['milk',750],['sugar',100],['walnut',60],['coconut',40],['cream',100]],
 st:[['قطّع العجين حتت صغيرة وحمّصها في الفرن.','Break the pastry into pieces and toast in the oven.'],['رصها في طبق مع المكسرات وجوز الهند.','Layer in a dish with nuts and coconut.'],['سخّن اللبن مع السكر وصبه عليها وحط القشطة.','Heat the milk with sugar, pour over and top with cream.'],['ادخلها الفرن لحد ما وشها يحمر.','Bake until the top is golden.']]},
{id:'roz_laban',n:['رز بلبن','Rice pudding'],sv:6,t:40,ing:[['milk',1000],['rice',100],['sugar',100],['cstarch',20]],
 st:[['اسلق الرز في مية لحد ما يستوي.','Boil the rice in water until soft.'],['ضيف اللبن والسكر وقلّب على نار هادية.','Add milk and sugar and stir on low heat.'],['خمّر النشا في لبن بارد وضيفه عشان يتخن.','Dissolve the cornstarch in cold milk and add to thicken.']]},
{id:'basbousa',n:['بسبوسة (قطعة)','Basbousa (piece)'],sv:12,t:50,ing:[['semolina',300],['sugar',400],['yogurt',150],['butter',100],['coconut',50]],
 st:[['اخلط السميد مع الزبادي والزبدة وجوز الهند وشوية سكر.','Mix semolina with yogurt, butter, coconut and some sugar.'],['افردها في صينية وقطّعها مربعات.','Spread in a tray and cut into squares.'],['ادخلها الفرن لحد ما تحمر وصب عليها القطر السخن.','Bake until golden and pour over cooled syrup.']]},
{id:'shakshuka',n:['شكشوكة','Shakshuka'],sv:2,t:20,ing:[['egg',200],['tomato',300],['onion',60],['oil',20],['pepper',50]],
 st:[['شوّح البصل والفلفل في الزيت.','Sauté the onion and pepper in oil.'],['ضيف الطماطم وسيبها تتسبك.','Add the tomato and simmer.'],['اكسر البيض فوقها وغطّيها لحد ما يستوي.','Crack the eggs on top and cover until set.']]},
{id:'tabbouleh',n:['تبولة','Tabbouleh'],sv:4,t:25,ing:[['bulgur',60],['herbs',150],['tomato',300],['onion',40],['lemon',60],['oil',40]],
 st:[['انقع البرغل في مية سخنة ١٥ دقيقة وصفّيه.','Soak the bulgur in hot water for 15 minutes and drain.'],['قطّع الخضرة والطماطم والبصل ناعم.','Chop herbs, tomato and onion finely.'],['اخلط الكل مع الليمون والزيت والملح.','Mix everything with lemon, oil and salt.']]}
];
/* Restaurant menus: estimates from typical recipes and portion weights. Not official numbers. */
const RESTS=[
{id:'abutarek',n:['كشري أبو طارق','Koshary Abou Tarek'],items:[
 [['كشري صغير','Koshari, small'],['~350 جم','~350 g'],395,12,62,11],[['كشري وسط','Koshari, medium'],['~500 جم','~500 g'],559,17,89,15],[['كشري كبير','Koshari, large'],['~700 جم','~700 g'],785,24,125,21],[['رز بلبن','Rice pudding'],['كوباية','cup'],303,8,52,7],[['مشروب غازي','Soft drink'],['٣٣٠ مل','330 ml'],140,0,35,0]]},
{id:'momen',n:['مؤمن','Mo\'men'],items:[
 [['ساندوتش فراخ كريسبي','Crispy chicken sandwich'],['ساندوتش','sandwich'],530,26,48,26],[['ساندوتش شاورما فراخ','Chicken shawarma sandwich'],['ساندوتش','sandwich'],481,37,35,21],[['ساندوتش شاورما لحمة','Beef shawarma sandwich'],['ساندوتش','sandwich'],564,38,38,28],[['برجر لحمة','Beef burger'],['ساندوتش','sandwich'],529,35,31,28],[['ساندوتش كفتة','Kofta sandwich'],['ساندوتش','sandwich'],523,28,42,27],[['ساندوتش طعمية','Ta\'ameya sandwich'],['ساندوتش','sandwich'],446,16,55,18],[['بطاطس مقلية','French fries'],['وسط','medium'],337,4,42,17]]},
{id:'cookdoor',n:['كوك دور','Cook Door'],items:[
 [['ساندوتش فراخ مشوية','Grilled chicken sandwich'],['ساندوتش','sandwich'],380,30,38,12],[['مكرونة ألفريدو','Chicken alfredo pasta'],['طبق','plate'],754,28,75,38],[['بيتزا','Pizza'],['شريحة','slice'],287,12,35,11],[['سلطة سيزر بالفراخ','Chicken Caesar salad'],['طبق','plate'],358,25,15,22],[['ستيك فراخ مع رز','Chicken steak with rice'],['طبق','plate'],602,40,70,18]]},
{id:'gad',n:['جاد','Gad'],items:[
 [['ساندوتش فول','Ful sandwich'],['ساندوتش','sandwich'],380,15,62,8],[['فطيرة مشلتت بالجبنة','Cheese feteer'],['فطيرة','pie'],482,13,48,26],[['فطيرة باللحمة','Meat feteer'],['فطيرة','pie'],506,22,47,25],[['حواوشي','Hawawshi'],['رغيف','loaf'],643,43,42,32],[['ساندوتش كبدة','Liver sandwich'],['ساندوتش','sandwich'],445,33,41,16],[['ساندوتش شاورما فراخ','Chicken shawarma sandwich'],['ساندوتش','sandwich'],481,37,35,21]]},
{id:'zooba',n:['زوبا','Zooba'],items:[
 [['ساندوتش طعمية بالسمسم','Sesame ta\'ameya sandwich'],['ساندوتش','sandwich'],430,15,52,18],[['كشري','Koshari'],['وسط','medium'],540,16,82,16],[['حواوشي','Hawawshi'],['ساندوتش','sandwich'],620,40,40,31],[['بطاطا مقلية','Sweet potato fries'],['طبق','plate'],327,3,45,15],[['عصير قصب','Sugarcane juice'],['كوباية','cup'],176,0,44,0]]},
{id:'felfela',n:['فلفلة','Felfela'],items:[
 [['فول بالزيت','Ful with oil'],['طبق','plate'],319,15,40,11],[['طعمية','Ta\'ameya'],['٤ أقراص','4 pieces'],468,19,44,25],[['ملوخية','Molokhia'],['طبق','plate'],173,9,17,10],[['كفتة مشوية','Grilled kofta'],['٣ أسياخ','3 skewers'],383,39,2,23],[['فراخ مشوية','Grilled chicken'],['نص فرخة','half chicken'],697,82,0,41]]},
{id:'dahan',n:['الدهان (مشويات)','El Dahan (grills)'],items:[
 [['كباب','Kebab'],['٢٥٠ جم','250 g'],610,56,2,42],[['كفتة','Kofta'],['٢٥٠ جم','250 g'],546,47,4,38],[['ريش ضاني','Lamb ribs'],['٢٥٠ جم','250 g'],516,51,0,33],[['بابا غنوج','Baba ghanoush'],['طبق','plate'],261,5,16,22],[['رز أبيض','White rice'],['طبق','plate'],239,4,43,5],[['عيش بلدي','Baladi bread'],['رغيف','loaf'],236,9,50,2]]},
{id:'sweets',n:['حلواني (العبد وأمثاله)','Sweets shop (El Abd and similar)'],items:[
 [['بسبوسة','Basbousa'],['قطعة','piece'],327,5,52,12],[['كنافة بالقشطة','Kunafa with qishta'],['قطعة','piece'],476,5,56,26],[['بقلاوة','Baklava'],['قطعة','piece'],288,5,32,16],[['أم علي','Om Ali'],['طبق','bowl'],521,11,61,28],[['كحك','Kahk'],['قطعة','piece'],208,3,27,10]]}
];
/* Meal-plan pools: [foodId, qty]. */
const POOLS={
lose:{b:[[[6,2],[15,1],[97,1],[96,1]],[[26,1],[147,1]],[[1,1],[89,1]],[[13,1],[16,1],[96,1],[97,1]],[[8,1],[18,2]],[[23,1],[156,1],[18,1]],[[10,1],[16,.5]]],
 l:[[[74,1],[51,.5],[89,1]],[[82,1],[52,.5],[89,1]],[[31,1],[89,1]],[[69,1],[89,1],[16,.5]],[[59,1],[74,1],[89,1]],[[33,1],[73,1],[51,.5]],[[84,1],[89,1],[51,.5]]],
 d:[[[23,1],[97,1],[6,2]],[[57,1],[88,1],[15,.5]],[[91,1],[74,1]],[[13,1],[16,1],[96,1],[97,1]],[[10,1],[16,.5]],[[59,1],[11,1]],[[8,1],[89,1]]],
 s:[[[148,1]],[[23,1]],[[147,1]],[[105,.5]],[[96,2]],[[149,1]],[[104,1]]]},
keep:{b:[[[3,1],[15,1]],[[1,1],[15,1],[97,1]],[[27,1],[147,1]],[[2,1],[89,1],[15,1]],[[8,1],[15,1],[96,1]],[[28,1],[23,1]],[[26,1],[106,.5]]],
 l:[[[73,1],[51,1],[89,1]],[[32,1],[51,1]],[[30,1],[73,1],[51,1]],[[29,1],[89,1]],[[41,1],[73,1]],[[54,1],[89,1]],[[77,1],[89,1]],[[69,1],[51,1],[89,1]],[[82,1],[51,1],[89,1]]],
 d:[[[1,1],[89,1]],[[116,1],[91,1]],[[114,1],[23,1]],[[56,1],[15,1],[89,1]],[[66,1],[89,1]],[[64,1],[89,1]],[[8,1],[16,1],[97,1]]],
 s:[[[23,1],[148,1]],[[106,1]],[[107,1]],[[102,1]],[[103,1]],[[147,1]],[[149,1],[105,.5]]]},
gain:{b:[[[3,1],[15,2],[25,1]],[[28,1],[11,1],[25,1]],[[5,1],[25,1]],[[26,1],[106,1],[147,1]],[[8,1],[17,2],[11,1],[25,1]],[[2,1],[15,2],[23,1]],[[27,1],[106,1],[147,1]]],
 l:[[[47,1],[89,1]],[[71,1],[51,1.5],[89,1]],[[29,1],[73,1],[89,1]],[[54,1],[75,1],[89,1]],[[77,1],[51,1]],[[36,1],[51,1],[89,1]],[[48,1],[89,1],[25,1]]],
 d:[[[64,1],[25,1]],[[66,1],[98,.5],[89,1]],[[65,1],[89,1]],[[5,1],[25,1],[147,1]],[[116,1],[23,1],[106,1]],[[113,1],[89,1]],[[68,1],[98,.5]]],
 s:[[[106,1],[147,1]],[[25,1],[107,1]],[[105,1],[23,1]],[[19,1],[18,2],[20,1]],[[145,1]],[[102,1],[106,1]],[[147,1],[105,1]]]}
};
