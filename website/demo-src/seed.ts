import { createRecord, createProperty, getObject, createTask, createNote, createTimeEntry, createMeeting, setEntityLinks, saveBlocks, getOrCreateDailyNote, saveDailyNoteBlocks } from '../../src/data';
import type { ContentBlock, ObjectKey, RecordRelationships } from '../../src/types';
import { encodeNoteBlocks } from '../../src/noteBlocks';

const day = (offset = 0) => {
  const date = new Date(); date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
};
const blocks = (...texts: string[]): ContentBlock[] => texts.map((text, position) => ({id:crypto.randomUUID(),blockType:position === 0 ? 'heading2' : 'paragraph',content:{text},position}));

async function record(kind: ObjectKey, name: string, fields: Record<string, unknown>, relationships: RecordRelationships) {
  let object = await getObject(kind);
  if (!object.properties.some(p => p.semanticRole === 'display_name')) {
    object = await createProperty(kind, { name:'Name', dataType:'text', semanticRole:'display_name', settings:{} });
  }
  const values: Record<string, unknown> = {};
  for (const property of object.properties) {
    if (property.semanticRole === 'display_name') values[property.id] = name;
    else if (property.semanticRole && property.semanticRole in fields) values[property.id] = fields[property.semanticRole];
    else if (property.semanticRole === 'hourly_rate') values[property.id] = 85;
    else if (property.semanticRole === 'workflow_status') values[property.id] = property.settings.options?.[0] || '';
  }
  const saved = await createRecord(kind, values, relationships);
  return saved.records[0].id;
}

export async function seedWorkspace() {
  const storage = window.__scopeDemoStorage;
  if (storage.getItem('seeded')) return;
  // If initialization was interrupted, restart the sample instead of duplicating it.
  storage.clear();
  storage.setItem('scope-theme', window.scopeTheme.value);
  storage.setItem('scope-accent-hue', '228');
  storage.setItem('scope-ai-settings-v2', JSON.stringify({enabled:true,askProvider:'local',meetingProvider:'local',transcriptionProvider:'on-device'}));
  const studio = await record('companies','Fieldwork Studio',{workflow_status:'Working'},{peopleIds:[],color:'#7e8aca'});
  const press = await record('companies','Northline Press',{workflow_status:'Working'},{peopleIds:[],color:'#c48c6c'});
  const jamie = await record('people','Jamie Davis',{workflow_status:'Working'},{companyId:studio,peopleIds:[],color:'#7e8aca'});
  const alex = await record('people','Alex Morgan',{workflow_status:'Working'},{companyId:press,peopleIds:[],color:'#c48c6c'});
  const website = await record('projects','Studio website',{workflow_status:'In Progress',start_date:day(-7),end_date:day(5)},{clientId:studio,peopleIds:[jamie],color:'#7186d2'});
  const identity = await record('projects','Fieldwork identity',{workflow_status:'Planned',start_date:day(2),end_date:day(14)},{clientId:studio,peopleIds:[jamie],color:'#aa83bd'});
  const editorial = await record('projects','Spring editorial',{workflow_status:'In Progress',start_date:day(-4),end_date:day(10)},{clientId:press,peopleIds:[alex],color:'#c3916d'});
  await saveBlocks('projects',website,blocks('A fresh home for good ideas.','Create a clear, welcoming portfolio for Fieldwork Studio. Let the work lead, with room for a little personality.','Next milestone: review the first homepage concept with Jamie.'));
  await saveBlocks('projects',identity,blocks('An identity with a point of view.','Explore a simple wordmark, an expressive type system, and a palette that feels at home in print and on screen.'));
  await saveBlocks('projects',editorial,blocks('Stories worth spending time with.','Bring the spring issue together: interviews, photography, and a few surprises.'));
  await createTask({title:'Explore the first homepage concept',description:'Start with the work. Sketch two directions and share a favorite.',status:'In progress',priority:'High',projectId:website,assigneePersonId:jamie,dueDate:day(),tags:['Design']});
  await createTask({title:'Send the project outline',description:'Confirm the scope, deliverables, and review dates.',priority:'Normal',projectId:identity,dueDate:day(),tags:['Planning']});
  await createTask({title:'Review the editorial shortlist',priority:'High',projectId:editorial,assigneePersonId:alex,dueDate:day(1),tags:['Editorial']});
  await createTask({title:'Collect references for the wordmark',priority:'Normal',projectId:identity,dueDate:day(3),tags:['Research']});
  await createTask({title:'Make room for the next good idea',description:'Add a note, link a project, or capture something in the inbox.',priority:'Low',dueDate:day(2)});
  await createTask({title:'Agree on the website direction',status:'Done',priority:'Normal',projectId:website,dueDate:day(-1)});
  const notes = await createNote({title:'Creative direction',noteType:'Brief',projectId:website,companyId:studio,personId:jamie,body:encodeNoteBlocks(blocks('A little clarity. A little character.','Lead with the projects, not a wall of introduction. Let images breathe and keep the navigation simple.','Typography should feel confident, warm, and easy to read.'))});
  const direction = notes.notes[0].id;
  await createNote({title:'Ideas for the spring issue',projectId:editorial,companyId:press,body:encodeNoteBlocks(blocks('A season of new perspectives.','A conversation with a local maker. A photo essay about small rituals. A short story that stays with you.'))});
  await createNote({title:'Welcome to the Scope demo',body:encodeNoteBlocks(blocks('Make yourself at home.','Everything here is fictional. Open a project, complete a task, create a note, or explore the Graph.','Changes stay in this browser. Use Reset demo in the top toolbar whenever you want a fresh start.','AI processing, recording, and connected services are available in the Mac app.'))});
  const meeting = await createMeeting({title:'Studio website kickoff',projectId:website,companyId:studio,participantIds:[jamie],participantNames:['Jamie Davis'],startsAt:`${day(-1)}T10:00:00`,endsAt:`${day(-1)}T10:30:00`,rawNotes:'Sample meeting notes. The studio wants a portfolio that is clear, warm, and easy to explore. Jamie will collect project images; the first concept is next.',summary:'The studio website will lead with selected projects and a simple introduction. Explore a first homepage concept, and bring visual references to the next review.'});
  await setEntityLinks(direction,[{targetEntityId:website,linkType:'related_to',context:'Creative direction for the studio website'},{targetEntityId:meeting.meetings[0].id,linkType:'related_to',context:'Direction agreed during kickoff'}]);
  await createTimeEntry({projectId:website,description:'Homepage research and first sketches',startedAt:`${day()}T09:00:00`,endedAt:`${day()}T10:15:00`,billable:true,hourlyRateMinor:8500,currency:'USD'});
  await createTimeEntry({projectId:editorial,description:'Editorial planning',startedAt:`${day()}T10:30:00`,endedAt:`${day()}T11:30:00`,billable:true,hourlyRateMinor:8500,currency:'USD'});
  const daily = await getOrCreateDailyNote(day());
  await saveDailyNoteBlocks(daily.id,blocks('A clear place to begin.','Today: get the homepage concept moving, send the outline, and leave a little room for the unexpected.'));
  storage.setItem('seeded','1');
}
