import { useEffect, useState } from "react"
import { firestore, storage } from "../lib/firebase";
import { onSnapshot, addDoc, setDoc, deleteDoc, collection, where, query, orderBy, updateDoc, getDoc } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";

export default function Todos() {
    const [todos, setTodos] = useState();

    useEffect(() => {
        const unregister = onSnapshot(query(
            collection(firestore, "todos"),
            where("done", "==", true),
            orderBy('title', 'asc')
        ), (data) => {
            console.log(data);
            setTodos(data.docs);
        });
        return () => unregister();
    }, []);

    async function addTodo(formEvent) {
        formEvent.preventDefault();
        const formData = new FormData(formEvent.currentTarget);

        const newItem = {
            title: formData.get('title'),
            done: !!formData.get('done')
        }

        const docRef = await addDoc(collection(firestore, "todos"), newItem);
        const file = formData.get('photo');
        const storageRef = ref(storage, `/todos/${docRef.id}`);
        const result = await uploadBytes(storageRef, file);
        console.log(result.metadata);
        await updateDoc(docRef, {
            storagePath: await getDownloadURL(storageRef)
        });
        alert("Data added");
        formEvent.reset();
    }

    function updateTodo(doc, newDoneValue) {
        updateDoc(doc.ref, {
            done: !!newDoneValue
        }).then(() => alert("Doc updated"));
    }

    function deleteTodo(doc) {
        deleteDoc(doc.ref).then(() => alert("Doc deleted"));
    }

    async function deletePhoto(doc) {
        const storageRef = ref(storage, `/todos/${doc.id}`);
        await deleteObject(storageRef);
        await updateDoc(doc.ref, {
            storagePath: null
        });
        alert("Photo deleted");
    }

    return <div>
        <form onSubmit={addTodo}>
            <input name="title" />
            <input type="checkbox" name="done" />
            <input type="file" name="photo" />
            <input type="submit" value="Add" />
        </form>
        {todos === undefined && <p>Chargement ...</p>}
        {todos?.length === 0 && <p>Pas de tâches</p>}
        {todos?.length > 0 && <table>
            <tbody>
                {todos?.map(doc => {
                    const item = {
                        id: doc.id,
                        ...doc.data()
                    };

                    return <tr key={item.id} >
                        <td>
                            {item.storagePath && <span style={{ position: "relative" }}>
                                <img src={item.storagePath} style={{
                                    height: 50,
                                    width: 50
                                }} />
                                <button onClick={() => deletePhoto(doc)} style={{
                                    backgroundColor: "red",
                                    color: "white",
                                    position: "absolute",
                                    right: 5,
                                    top: 5
                                }}>x</button>
                            </span>
                            }
                        </td>
                        <td>
                            {item.title}
                        </td>
                        <td>
                            <input type="checkbox" checked={item.done}
                                onChange={
                                    (event) => updateTodo(doc, event.currentTarget.value)
                                } />
                        </td>
                        <td>
                            <button onClick={() => deleteTodo(doc)}>Delete</button>
                        </td>
                    </tr>
                })}
            </tbody>
        </table>}
    </div>
}