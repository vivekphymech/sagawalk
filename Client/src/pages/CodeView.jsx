import { useOutletContext, useNavigate } from "react-router-dom";
import CodeViewer from "../components/CodeViewer";

export default function CodeView() {
    const { currentConversationId } = useOutletContext();
    const navigate = useNavigate();

    return (
        <div className="absolute inset-0 bg-[#1A1A1A] z-30">
            <CodeViewer
                conversationId={currentConversationId}
                onClose={() => navigate('/AppBuilder')}
            />
        </div>
    );
}
