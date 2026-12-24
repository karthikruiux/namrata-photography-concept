import json
T={}
S='''wedding|7669990|happy-couple-on-their-wedding-day|A groom adjusts the bride’s garland while family watches and smiles|50% 32%
wedding|7669989|a-couple-during-their-wedding|A South Indian couple seated at the wedding ritual, wearing jasmine garlands
wedding|33508493|joyful-haldi-ceremony-with-flower-petals|A bride laughing under a shower of petals at her haldi
wedding|28210860|a-bride-and-groom-are-getting-their-wedding-ceremony|A groom applies sindoor as relatives lean in
wedding|20493946|close-up-of-a-woman-looking-down-at-her-jewelry|A bride in gold jewellery looking down, jasmine in her hair
wedding|35872883|traditional-indian-wedding-ceremony-outdoors|A bride places a garland on the groom under hanging flowers
wedding|32235798|traditional-indian-wedding-ritual-ceremony|Hands holding betel leaves during a wedding ritual
wedding|34245192|34245192|Mehendi and red bangles against a purple silk saree
wedding|33786302|vibrant-traditional-indian-haldi-ceremony-celebration|A bride at her haldi, ringed by turmeric-covered hands
wedding|16151770|traditional-wedding-ceremony|A couple exchange garlands under an open sky
wedding|38380926|close-up-of-bridal-mehndi-hands-at-indian-wedding|A couple’s hands joined during the ceremony
wedding|15099755|face-of-woman-with-jewelry|A bride in red and green silk, eyes closed
prewedding|37912250|romantic-indian-couple-pre-wedding-portrait|A couple below a dark rock face, the pink saree flying in the wind|29% 62%
prewedding|29153203|romantic-indian-wedding-couple-outdoors|A couple in white and silk standing close on an open field
prewedding|33328755|bengali-couple-s-romantic-outdoor-portrait|A couple on old steps beside a weathered red wall
prewedding|16196490|wedding-photography|A couple forehead to forehead in dry grass at dusk
prewedding|32878576|romantic-indian-pre-wedding-outdoor-shoot|A couple in a suit and a pink saree on a green lane
prewedding|25742763|creative-pre-wedding-photoshoot-fotographiya|A couple in front of a carved stone pavilion
prewedding|22591475|photo-of-the-bride-and-groom-wearing-traditional-clothing|A couple in red and white under a grey sky
prewedding|19734103|traditional-indian-wedding-couple|A couple in green and grey before a brick wall
engagement|41462482|elegant-indian-engagement-couple-portrait|A man kisses his partner’s hand as she smiles|75% 40%
engagement|11205712|man-wearing-woman-wedding-ring|A ring being placed on a hand with mehendi
engagement|15993615|couple-holding-wedding-rings|A couple in garlands showing their rings to each other
engagement|1456613|man-and-woman-holding-wedding-rings|Two hands holding rings together, one with mehendi
engagement|28411898|close-up-of-couple-holding-hands-with-jewelry|A couple’s hands folded together, rings showing
engagement|17284626|hand-holding-ring|Silhouette of a ring held out towards a hand
engagement|33167309|beautiful-indian-wedding-ceremony-portrait|A couple standing with garlands in front of a red stage
engagement|19201996|man-hands-putting-engagement-ring-on-woman|A ring slipped onto a finger, seen from the side
reception|15582307|newlywed-couple-dancing|A couple dancing on stage under hanging flowers|50% 40%
reception|41392799|elegant-indian-wedding-reception-in-hubballi|A bride in a deep red gown under a chandelier
reception|35635687|elegant-indian-wedding-couple-portrait|A couple holding each other in low light
reception|28589007|traditional-indian-wedding-dance-celebration|A groom spins the bride in a hotel ballroom
reception|41400664|joyful-indian-wedding-celebration-in-mumbai|A couple raise their joined hands on stage as guests clap
reception|26558731|the-bride-and-groom-dancing-at-the-reception|A couple dancing under stage lights at night
reception|30992968|couple-dancing-at-outdoor-wedding-night-ceremony|A couple dancing on a lawn under string lights
reception|30762751|elegant-indian-wedding-embrace-with-traditional-attire|A seated bride leaning into the groom
firstbirthday|8339086|baby-eating-cake|A one-year-old with a cake in front of a tropical set|50% 60%
firstbirthday|40455592|celebration-of-indian-cultural-family-moment-outdoors|A father lifts the baby up while the mother reaches out
firstbirthday|16322563|child-eating-birthday-cake|A baby leaning in to bite the birthday cake
firstbirthday|15016334|baby-with-balloon-and-cake-for-birthday|A baby in a party hat beside a cake and a white balloon
firstbirthday|34616935|colorful-first-birthday-celebration-setup|A baby between balloons, a cake and the word ONE
firstbirthday|40455494|happy-family-portrait-in-traditional-attire-outdoors|Parents holding a laughing baby
firstbirthday|11782073|a-birthday-cake-on-a-cake-stand|A pink cake under a balloon garland that spells ONE
firstbirthday|7328324|a-family-celebrating-first-birthday-of-their-child|A mother lights the candles as father and baby wait
birthday|30307073|family-celebrating-child-s-birthday-with-candles|A child lit by candles, with both parents smiling|50% 40%
birthday|39415407|adorable-toddler-birthday-cake-smash-celebration|A small girl eating her yellow birthday cake
birthday|7100318|photograph-of-children-blowing-cake-candles|Five children leaning over one birthday cake
birthday|32333364|joyful-birthday-party-with-sparklers-and-friends-photo-by-alexander-mass|Friends laughing with sparklers in the air
birthday|9628335|a-girl-blowing-the-candles-on-a-birthday-cake|A girl in a gold dress blowing out her candles
birthday|5278425|a-boy-looking-at-the-lighted-candles-on-a-cake|A boy looking at three candles in the dark
birthday|27176824|smiling-women-and-man-standing-with-birthday-cake-and-sparklers|Three friends in party hats with a cake and sparklers
birthday|8104174|children-at-a-birthday-party|A boy blowing out candles while friends cheer'''
L=[]
for r in S.split('\n'):
    a=r.split('|');s,i,slug,alt=a[:4];t=(slug if slug!=i else 'intricate-mehndi-design-on-brides-hands').replace('-',' ').capitalize()
    d=dict(id='p'+i,shoot=s,src=f'px/{i}-b.jpg',alt=alt,by='Alexander Mass' if i=='32333364' else '',title=t,url=f'https://www.pexels.com/photo/{slug}-{i}/' if slug!=i else f'https://www.pexels.com/photo/{i}/',licence='Pexels licence')
    if len(a)>4:d['at']=a[4]
    L.append(d)
json.dump(L,open('list.json','w'),ensure_ascii=False)
P=lambda *x:['p'+str(i) for i in x]
json.dump(dict(hero='p37912250',columns=[P(16196490,1456613,7100318,28210860,40455592,35635687),P(35872883,41392799,8339086,33508493,15582307,28411898),P(15993615,7669989,37912250,41462482,32333364),P(30307073,29153203,11205712,33786302,26558731,16322563),P(20493946,41400664,9628335,34245192,33328755,28589007)],
 day=[[f'p{a}',b] for a,b in ((34245192,'Mehendi'),(33508493,'Haldi'),(20493946,'Getting ready'),(35872883,'Garlands'),(7669989,'Muhurtham'),(32235798,'Rituals'),(7669990,'Just after'),(28589007,'Reception'))]),open('wall.json','w'),ensure_ascii=False)
print(len(L),' '.join(d['id'][1:] for d in L))
