export function todayPriority({note=false,reaction=false,checkedIn=false,partnerCheckedIn=false,wroteNote=false}={}){
 if(note)return 'inbox-note';
 if(reaction)return 'inbox-reaction';
 if(!checkedIn)return 'quick-checkin';
 if(partnerCheckedIn)return 'our-scene';
 return wroteNote?'our-space':'write-note';
}
