import React from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import ReactPlayer from 'react-player'


const FreePreview = ({ show, handleClose, freeLesson }) => {
    return (
        <Modal size='lg' show={show} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>{freeLesson.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {/* <ReactPlayer
                width='100%'
                height='100%'
                controls
                config={{
                    file:{
                        attributes:{
                            controlsList:'nodownload'
                        }
                    }
                }}
                url={freeLesson.videoUrl}
                /> */}

                <div style={{ marginTop: '1rem' }}>
                    <video
                        
                        width=" 100%"
                        height="auto"
                        controls
                        style={{ borderRadius: '6px' }}
                    >
                        <source src={freeLesson.video_url} type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>

            </Modal.Footer>
        </Modal>
    )
}

export default FreePreview
