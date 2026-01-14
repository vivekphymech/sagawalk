import { useOutletContext } from "react-router-dom";
import CodeViewer from "../components/CodeViewer";

export default function CodeView() {
    const { currentConversationId } = useOutletContext();

    return (
        <div className="absolute inset-0 bg-[#1A1A1A] z-30">
            <CodeViewer
                conversationId={currentConversationId}
            />
        </div>
    );
}
