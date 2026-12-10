function MacFeature({feature = 'This feature'}: {feature?: string}) {
  return <section className="demo-mac-feature"><span aria-hidden="true">✳</span><h2>{feature} is in Scope for Mac.</h2><p>The browser demo lets you explore projects, tasks, notes, meetings, time, and connections with sample data. AI processing, live recording, and service connections run in the Mac app.</p><a href="../#download">Get Scope for Mac</a></section>;
}
export const AIConfiguration = () => <MacFeature feature="AI processing" />;
export const IntelligenceWorkspace = () => <MacFeature feature="Ask Scope" />;
export const MeetingIntelligence = () => <MacFeature feature="Meeting AI" />;
export const FloatingAskScope = () => null;
export const AppleIntegrations = () => <MacFeature feature="Apple connections" />;
export const GmailIntegrations = () => <MacFeature feature="Gmail" />;
export const SlackConnections = () => <MacFeature feature="Slack" />;
export const AudioSettings = () => <MacFeature feature="Audio recording" />;
