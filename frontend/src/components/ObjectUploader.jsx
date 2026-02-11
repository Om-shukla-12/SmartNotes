import { useState, useRef, useEffect } from "react";
import Uppy from "@uppy/core";
import DashboardModal from "@uppy/react/dashboard-modal";
import "@uppy/core/css/style.min.css";
import "@uppy/dashboard/css/style.min.css";
import AwsS3 from "@uppy/aws-s3";
import { Button } from "@/components/ui/button";

export function ObjectUploader({
    maxNumberOfFiles = 1,
    maxFileSize = 10485760,
    onGetUploadParameters,
    onComplete,
    buttonClassName,
    children,
    onClick,
    ...props
}) {
    const [showModal, setShowModal] = useState(false);

    // Use refs to avoid stale closures in Uppy callbacks
    const paramsRef = useRef(onGetUploadParameters);
    const completeRef = useRef(onComplete);

    useEffect(() => {
        paramsRef.current = onGetUploadParameters;
        completeRef.current = onComplete;
    }, [onGetUploadParameters, onComplete]);

    const [uppy] = useState(() => new Uppy({
        restrictions: {
            maxNumberOfFiles,
            maxFileSize,
        },
        autoProceed: false,
    })
        .use(AwsS3, {
            shouldUseMultipart: false,
            getUploadParameters: (file) => paramsRef.current?.(file),
        })
        .on("complete", (result) => {
            completeRef.current?.(result);
        }));

    return (<div>
        <Button onClick={(e) => {
            console.log("[ObjectUploader] Button clicked", e);
            onClick?.(e);
            console.log("[ObjectUploader] Opening modal");
            setShowModal(true);
        }} className={buttonClassName} {...props}>
            {children}
        </Button>

        <DashboardModal uppy={uppy} open={showModal} onRequestClose={() => {
            console.log("[ObjectUploader] Modal closing");
            setShowModal(false);
        }} proudlyDisplayPoweredByUppy={false} />
    </div>);
}
