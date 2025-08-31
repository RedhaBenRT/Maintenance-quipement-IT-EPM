import { useState, useEffect } from "react";
import {v4 as uuidv4 } from 'uuid' ;
import api from "./services/api";
import { HardDrive } from "lucide-react";
import {
  Bell,
  User,
  LogOut,
  Monitor,
  Printer,
  Settings,
  CheckCircle,
  AlertCircle,
  Clock,
  Mail,
  Lock,
  Eye,
  CircleDot,
  EyeOff,
} from "lucide-react";

export default function MaintenanceApp() {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // App states
  const [userType, setUserType] = useState("employee");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [equipments, setEquipments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [newRequestDescription, setNewRequestDescription] = useState("");
  const [showNewRequestForm, setShowNewRequestForm] = useState(false);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    department: "",
    assignedEquipment: [],
  });

  const [newEquipmentName, setNewEquipmentName] = useState("");
  const [newEquipmentType, setNewEquipmentType] = useState("");
  const [newEquipmentQty, setNewEquipmentQty] = useState(1);
  const [equipmentError, setEquipmentError] = useState("");

  // Load user type based on current user
  useEffect(() => {
    if (currentUser) {
      setUserType(currentUser.role);
    }
  }, [currentUser]);

  // Load data from backend on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const equipmentRes = await api.getEquipments();
        setEquipments(equipmentRes.data);

        const requestsRes = await api.getRequests();
        setRequests(requestsRes.data);

        const usersRes = await api.getUsers();
        setUsers(usersRes.data);
      } catch (err) {
        console.error("Failed to load data:", err);
      }
    };

    fetchData();
  }, []);

  // Handle Login
  const handleLogin = async () => {
    setLoginError("");
    try {
      const res = await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setCurrentUser(data.user);
        localStorage.setItem("currentUser", JSON.stringify(data.user));
      } else {
        setLoginError("Email ou mot de passe incorrect");
      }
    } catch (err) {
      setLoginError("Erreur serveur");
      console.error(err);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
  };

  // Add New User
  const handleAddUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password || !newUser.role) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    try {
      const res = await api.createUser(newUser);
      alert("Utilisateur ajouté avec succès !");
      
      const updatedUsersRes = await api.getUsers();
      setUsers(updatedUsersRes.data);

      setNewUser({
        name: "",
        email: "",
        password: "",
        role: "",
        department: "",
        assignedEquipment: []
      });
    } catch (err) {
      alert("Erreur lors de l'ajout d'utilisateur");
      console.error(err);
    }
  };

  // Add New Equipment
  const handleAddEquipment = async () => {
    if (!newEquipmentName || !newEquipmentType || newEquipmentQty <= 0) {
      setEquipmentError("Veuillez remplir tous les champs correctement.");
      return;
    }

    const newEq = {
      name: newEquipmentName,
      type: newEquipmentType,
      totalQuantity: parseInt(newEquipmentQty),
      availableQuantity: parseInt(newEquipmentQty)
    };

    try {
      const res = await api.createEquipment(newEq);
      setEquipments([...equipments, res.data]);

      setNewEquipmentName("");
      setNewEquipmentType("");
      setNewEquipmentQty(1);
      setEquipmentError("");
    } catch (err) {
      alert("Erreur lors de l'ajout d'équipement");
    }
  };

  // Create New Request
  const handleCreateRequest = async () => {
  if (!selectedEquipment) return;

  const newRequest = {
    equipmentId: selectedEquipment._id,
    description: newRequestDescription.trim() || "Aucune description fournie",
    status: "New Request",
    date: new Date().toISOString(),
    user: currentUser._id
  };

  try {
    const res = await api.createRequest(newRequest);
    setRequests([...requests, res.data]);

    // Reset form
    setShowNewRequestForm(false);
    setSelectedEquipment(null);
    setNewRequestDescription("");

    alert("Requête envoyée avec succès !");
  } catch (err) {
    alert("Erreur lors de l'envoi de la requête");
    console.error(err);
  }
};

  // Update Request Status
  const updateRequestStatus = async (requestId, newStatus) => {
    try {
      const res = await api.updateRequest(requestId, { status: newStatus });
      const updated = requests.map((req) =>
        req._id === requestId ? res.data : req
      );
      setRequests(updated);
    } catch (err) {
      alert("Erreur lors de la mise à jour du statut");
    }
  };

  // Utility functions
  const getStatusIcon = (status) => {
    switch (status) {
      case "New Request":
        return <AlertCircle className="text-blue-500" />;
      case "En Réparation":
        return <Clock className="text-yellow-500" />;
      case "Réparé":
        return <CheckCircle className="text-green-500" />;
      case "Irréparable":
        return <AlertCircle className="text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "New Request":
        return "bg-blue-100 text-blue-800";
      case "En Réparation":
        return "bg-yellow-100 text-yellow-800";
      case "Réparé":
        return "bg-green-100 text-green-800";
      case "Irréparable":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100";
    }
  };

  // Auto-login from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  // Only show login UI if not authenticated
      if (!isAuthenticated) {
  return (
    <div 
      className="relative flex items-center justify-center min-h-screen bg-gray-900"
      style={{
        backgroundImage: `url('images/EPMP.gif')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black opacity-40"></div>

      {/* Login Card */}
      <div className="z-10 bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
        >
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">EPM</div>
          </div>

          <h1 className="text-2xl font-bold text-center text-gray-800 mb-8">Maintenance EPM - Connexion</h1>

          {loginError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
              {loginError}
            </div>
          )}

          {/* Email Input */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail size={18} className="text-gray-400" />
              </div>
              <input
                id="email"
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">Mot de passe</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 w-full border rounded-lg px-3 py-2"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleLogin();
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center mb-6">
            <input
              id="remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="remember" className="ml-2 block text-sm text-gray-700">Se souvenir de moi</label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
          >
            Se connecter
          </button>
        </form>
      </div>

      {/* Footer Credit – Below login card */}
      <footer className="absolute bottom-2 text-center w-full z-10">
        <p className="text-white text-xs">
          © 2025 Maintenance EPM – Créé par BENHAMDI Mohamed Reda
        </p>
        <p className="mt-1 text-white text-xs opacity-70">
          Tous droits réservés.
        </p>
      </footer>
    </div>
  );
}

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md p-6">
        <div className="flex items-center mb-8">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">EPM</div>
          <h1 className="ml-3 text-xl font-semibold">Maintenance EPM</h1>
        </div>

        <nav className="space-y-2">
          <button
            className={`flex items-center p-3 w-full rounded-lg hover:bg-blue-50 ${activeTab === "dashboard" ? "bg-blue-100 text-blue-700" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            <Monitor size={18} className="mr-3" />
            Tableau de bord
          </button>
          <button
            className={`flex items-center p-3 w-full rounded-lg hover:bg-blue-50 ${activeTab === "requests" ? "bg-blue-100 text-blue-700" : ""}`}
            onClick={() => setActiveTab("requests")}
          >
            <Bell size={18} className="mr-3" />
            Requêtes
          </button>
          {userType === "admin" && (
            <button
              className={`flex items-center p-3 w-full rounded-lg hover:bg-blue-50 ${activeTab === "users" ? "bg-blue-100 text-blue-700" : ""}`}
              onClick={() => setActiveTab("users")}
            >
              <User size={18} className="mr-3" />
              Utilisateurs
            </button>
          )}
          {userType === "employee" && (
          <button
            className={`flex items-center p-3 w-full rounded-lg hover:bg-blue-50 ${activeTab === "my-equipment" ? "bg-blue-100 text-blue-700" : ""}`}
            onClick={() => setActiveTab("my-equipment")}
          >
            <HardDrive size={18} className="mr-3" />
            Mes équipements
          </button>
          )}
          {userType === "admin" && (
            <button
              className={`flex items-center p-3 w-full rounded-lg hover:bg-blue-50 ${activeTab === "equipment" ? "bg-blue-100 text-blue-700" : ""}`}
              onClick={() => setActiveTab("equipment")}
            >
              <Printer size={18} className="mr-3" />
              Équipements
            </button>
          )}
          <button
            className={`flex items-center p-3 w-full rounded-lg hover:bg-blue-50 ${activeTab === "settings" ? "bg-blue-100 text-blue-700" : ""}`}
            onClick={() => setActiveTab("settings")}
          >
            <Settings size={18} className="mr-3" />
            Paramètres
          </button>
        </nav>

        <div className="mt-auto pt-6">
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              {currentUser?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="ml-3">
              <p className="font-medium text-sm">{currentUser?.name || "Utilisateur"}</p>
              <p className="text-xs text-gray-500">{currentUser?.role === "admin" ? "Administrateur" : "Employé"}</p>
            </div>
            <button onClick={handleLogout} className="ml-auto text-gray-500 hover:text-red-500">
              <LogOut size={18} />
            </button>
          </div>
          {userType === "admin" && (
          <button
            onClick={() => setUserType(userType === "employee" ? "admin" : "employee")}
            className="w-full mt-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-4 rounded transition-colors"
          >
            Mode {userType === "employee" ? "Admin" : "Employé"}
          </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">
            {activeTab === "dashboard" && "Tableau de bord"}
            {activeTab === "requests" && "Gestion des requêtes"}
            {activeTab === "users" && "Gestion des utilisateurs"}
            {activeTab === "equipment" && "Gestion des équipements"}
            {activeTab === "settings" && "Paramètres"}
          </h2>
          <div className="flex items-center">
            <button className="mr-4 text-gray-500 hover:text-gray-700" onClick={() => alert("Notifications")}>
              <Bell size={20} />
            </button>
          </div>
        </header>

        <main className="p-6">
          {/* Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div>
              {userType === "admin" && (

                <div className="space-y-6 bottom-6 ">
                {/* New Request Card – Full Width */}
                <div className="bg-white shadow rounded-lg p-6 flex items-center justify-center text-center w-full">
                  <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                    <AlertCircle size={24} className="text-blue-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Nouvelle Requête</h3>
                    <p className="text-2xl font-semibold">
                      {requests.filter(r => r.status === "New Request").length}
                    </p>
                  </div>
                </div>

                

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white shadow rounded-lg p-6 flex items-center">
                  <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Équipements réparés</h3>
                    <p className="text-2xl font-semibold">
                      {requests.filter((r) => r.status === "Réparé").length}
                    </p>
                  </div>
                </div>

                <div className="bg-white shadow rounded-lg p-6 flex items-center">
                  <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
                    <Clock size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Requêtes en réparation</h3>
                    <p className="text-2xl font-semibold">
                      {requests.filter((r) => r.status === "En Réparation").length}
                    </p>
                  </div>
                </div>

                <div className="bg-white shadow rounded-lg p-6 flex items-center">
                  <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
                    <AlertCircle size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Équipements irréparables</h3>
                    <p className="text-2xl font-semibold">
                      {requests.filter((r) => r.status === "Irréparable").length}
                    </p>
                  </div>
                </div>
                </div>
                </div>
              )}


              {/* Conditional Stats for Employee */}
              {userType !== "admin" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">                  
                  <div className="bg-white shadow rounded-lg p-6 flex items-center">
                    <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                      <CheckCircle size={24} />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Équipements réparés</h3>
                      <p className="text-2xl font-semibold">
                        {requests.filter(r => r.status === "Réparé" && r.user === currentUser._id).length}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white shadow rounded-lg p-6 flex items-center">
                    <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
                      <Clock size={24} />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Requêtes en réparation</h3>
                      <p className="text-2xl font-semibold">
                        {requests.filter(r => r.status === "En Réparation" && r.user === currentUser._id).length}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white shadow rounded-lg p-6 flex items-center">
                    <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
                      <AlertCircle size={24} />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Équipements irréparables</h3>
                      <p className="text-2xl font-semibold">
                        {requests.filter(r => r.status === "Irréparable" && r.user === currentUser._id).length}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Table of Latest Requests */}
              <div className="bg-white shadow rounded-lg p-6 mt-6">
                <h3 className="text-lg font-medium mb-6">
                  {userType === "admin" ? "Dernières requêtes de réparation" : "Mes dernières requêtes"}
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm font-medium text-gray-500">
                        <th className="pb-3 pl-4">Équipement</th>
                        {userType === "admin" && <th className="pb-3">Utilisateur</th>}
                        <th className="pb-3">Description</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3 pr-4">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests
                        .filter(req => userType === "admin" || req.user === currentUser._id)
                        .sort((a, b) => new Date(b.date) - new Date(a.date))
                        .slice(0, 5)
                        .map(req => {
                          const eq = equipments.find(e => e._id === req.equipmentId);
                          const user = users.find(u => u._id === req.user);

                          return (
                            <tr key={req._id} className="border-b hover:bg-gray-50">
                              <td className="py-4 pl-4">{eq?.name || "Équipement introuvable"}</td>
                              {userType === "admin" && <td className="py-4">{user?.name || "Inconnu"}</td>}
                              <td className="py-4 truncate max-w-xs">{req.description}</td>
                              <td className="py-4">
                                {new Date(req.date).toLocaleString("fr-FR", {
                                  year: "numeric",
                                  month: "2-digit",
                                  day: "2-digit",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </td>
                              <td className="py-4">
                                <div className="flex items-center">
                                  {getStatusIcon(req.status)}
                                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(req.status)}`}>
                                    {req.status}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Requests Tab */}
            {activeTab === "requests" && (
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-medium">
                    {userType === "admin" ? "Toutes les requêtes" : "Mes requêtes"}
                  </h3>

                  {/* Show "Nouvelle Requête" only for non-admin users */}
                  {userType !== "admin" && (
                    <button
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                      onClick={() => setShowNewRequestForm(true)}
                    >
                      Nouvelle Requête
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm font-medium text-gray-500">
                        <th className="pb-3 pl-4">Équipement</th>
                        {userType === "admin" && <th className="pb-3">Utilisateur</th>}
                        <th className="pb-3">Description</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3 pr-4">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests
                        .filter(req => userType === "admin" || req.user === currentUser._id)
                        .sort((a, b) => new Date(b.date) - new Date(a.date))
                        .map(req => {
                          const eq = equipments.find(e => e._id === req.equipmentId);
                          const reqUser = users.find(u => u._id === req.user);

                          return (
                            <tr key={req._id} className="border-b hover:bg-gray-50">
                              <td className="py-4 pl-4">{eq?.name || "Équipement introuvable"}</td>
                              {userType === "admin" && <td className="py-4">{reqUser?.name || "Inconnu"}</td>}
                              <td className="py-4 truncate max-w-xs">{req.description}</td>
                              <td className="py-4">
                                {new Date(req.date).toLocaleString("fr-FR", {
                                  year: "numeric",
                                  month: "2-digit",
                                  day: "2-digit",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </td>
                              <td className="py-4">
                                {userType === "admin" ? (
                                  <select
                                    value={req.status}
                                    onChange={(e) => updateRequestStatus(req._id, e.target.value)}
                                    className="border rounded-lg px-2 py-1 text-sm"
                                  >
                                    <option value="New Request">New Request</option>
                                    <option value="En Réparation">En Réparation</option>
                                    <option value="Réparé">Réparé</option>
                                    <option value="Irréparable">Irréparable</option>
                                  </select>
                                ) : (
                                  <div className={`inline-flex items-center ${getStatusClass(req.status)}`}>
                                    {getStatusIcon(req.status)}
                                    <span className="ml-2">{req.status}</span>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          {/* User Equipment Tab */}
          {activeTab === "my-equipment" && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium mb-6">Mes Équipements</h3>

              {/* Show message if no equipment assigned */}
              {currentUser.assignedEquipment.length === 0 && (
                <p className="text-gray-500">Aucun équipement assigné pour le moment.</p>
              )}

              {/* Table of assigned equipment */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm font-medium text-gray-500">
                      <th className="pb-3 pl-4">Nom</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Statut</th>
                      <th className="pb-3 pr-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipments
                      .filter(eq => currentUser.assignedEquipment.includes(eq._id))
                      .map((eq) => (
                        <tr key={eq._id} className="border-b hover:bg-gray-50">
                          <td className="py-4 pl-4">{eq.name}</td>
                          <td className="py-4">{eq.type}</td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800`}>
                              Opérationnel
                            </span>
                          </td>
                          <td className="py-4 pr-4">
                            <button
                              className="text-blue-600 hover:text-blue-800"
                              onClick={() => {
                                setSelectedEquipment(eq);
                                setShowNewRequestForm(true);
                              }}
                            >
                              Signaler
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* Admin: Users Tab */}
          {activeTab === "users" && userType === "admin" && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium mb-6">Gestion des utilisateurs</h3>

              {/* Add New User Form */}
              <div className="mb-6 border-b pb-6">
                <h4 className="font-medium mb-4">Ajouter un utilisateur</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                    <input
                      type="text"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    >
                      <option value="">Sélectionner un rôle</option>
                      <option value="employee">Employé</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Département</label>
                    <input
                      type="text"
                      value={newUser.department}
                      onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>

                  <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Équipements assignés
                  </label>
                  <select
                    multiple
                    value={newUser.assignedEquipment}
                    onChange={(e) => {
                    const selectedOptions = Array.from(e.target.selectedOptions).map(opt => opt.value);
                    setNewUser({ ...newUser, assignedEquipment: selectedOptions });
                  }}
                    className="w-full border rounded-lg px-3 py-2 h-24"
                  >
                    {equipments.length > 0 ? (
                      equipments.map((eq) => (
                        <option key={eq._id} value={eq._id}>
                          {eq.name}
                        </option>
                      ))
                    ) : (
                      <option disabled>Aucun équipement disponible</option>
                    )}
                  </select>
                </div>


                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                    onClick={handleAddUser}
                  >
                    Ajouter Utilisateur
                  </button>
                </div>
              </div>

              {/* Users Table */}
              <div>
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm font-medium text-gray-500">
                      <th className="pb-3 pl-4">Nom</th>
                      <th className="pb-3">Email</th>
                      <th className="pb-3">Rôle</th>
                      <th className="pb-3">Département</th>
                      <th className="pb-3">Équipements assignés</th>
                      <th className="pb-3 pr-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="py-4 pl-4">{user.name}</td>
                        <td className="py-4">{user.email}</td>
                        <td className="py-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.role === "admin" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {user.role === "admin" ? "Administrateur" : "Employé"}
                          </span>
                        </td>
                        <td className="py-4">{user.department || "-"}</td>
                        <td className="py-4">
                          {user.assignedEquipment && user.assignedEquipment.length > 0 ? (
                            user.assignedEquipment.map(eqId => {
                              const eq = equipments.find(e => e._id === eqId); // Use _id if backend returns MongoDB IDs
                              return eq ? (
                                <span key={eqId} className="inline-block bg-gray-100 rounded px-2 py-1 mr-2 text-xs">
                                  {eq.name}
                                </span>
                              ) : null;
                            })
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="py-4 pr-4">
                          <button className="text-blue-600 hover:text-blue-800 mr-3">Modifier</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Admin: Equipment Tab */}
          {activeTab === "equipment" && userType === "admin" && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium mb-6">Gestion des équipements</h3>

              {/* Add New Equipment Form */}
              <div className="mb-6 border-b pb-6">
                <h4 className="font-medium mb-4">Ajouter un équipement</h4>
                {equipmentError && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">{equipmentError}</div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'équipement</label>
                    <input
                      type="text"
                      placeholder="Ex: Laptop HP ProBook"
                      value={newEquipmentName}
                      onChange={(e) => setNewEquipmentName(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type d'équipement</label>
                    <select
                      value={newEquipmentType}
                      onChange={(e) => setNewEquipmentType(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                    >
                      <option value="">Sélectionner un type</option>
                      <option value="Ordinateur">Ordinateur</option>
                      <option value="Imprimante">Imprimante</option>
                      <option value="Réseau">Réseau</option>
                      <option value="Stockage">Stockage</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantité</label>
                    <input
                      type="number"
                      min="1"
                      value={newEquipmentQty}
                      onChange={(e) => setNewEquipmentQty(parseInt(e.target.value) || 1)}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                    onClick={handleAddEquipment}
                  >
                    Ajouter Équipement
                  </button>
                </div>
              </div>

              {/* Equipments Table */}
              <div>
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm font-medium text-gray-500">
                      <th className="pb-3 pl-4">Nom</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Quantité Totale</th>
                      <th className="pb-3">Quantité Disponible</th>
                      <th className="pb-3 pr-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipments.map((eq, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="py-4 pl-4">{eq.name}</td>
                        <td className="py-4">{eq.type}</td>
                        <td className="py-4">{eq.totalQuantity}</td>
                        <td className="py-4">{eq.availableQuantity}</td>
                        <td className="py-4 pr-4">
                          <button
                            className="text-blue-600 hover:text-blue-800"
                            onClick={() => {
                              setSelectedEquipment(eq);
                              setShowNewRequestForm(true);
                            }}
                          >
                            Signaler
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium mb-6">Paramètres</h3>
              <p className="text-gray-500">Page des paramètres de l'application</p>
              <div className="mt-6">
                <h4 className="font-medium mb-3">Préférences</h4>
                <div className="flex items-center mb-3">
                  <input
                    id="notifications"
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="notifications" className="ml-2 block text-sm text-gray-700">
                    Activer les notifications
                  </label>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* New Request Modal */}
        {showNewRequestForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-medium mb-4">Signaler un problème</h3>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Équipement</label>
                <select
                value={selectedEquipment ? selectedEquipment._id : ""}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  const equip = equipments.find(eq => eq._id === selectedId);
                  setSelectedEquipment(equip || null);
                }}
                className="w-full border rounded-lg p-2"
              >
                <option value="">Sélectionner un équipement</option>
                {equipments
                  .filter(eq =>
                    currentUser.assignedEquipment.some(id => id.toString() === eq._id.toString())
                  )
                  .map(eq => (
                    <option key={eq._id} value={eq._id}>
                      {eq.name}
                    </option>
                  ))
                }
              </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description du problème</label>
                <textarea
                  className="w-full border rounded-lg p-2"
                  rows={4}
                  value={newRequestDescription}
                  onChange={(e) => setNewRequestDescription(e.target.value)}
                  placeholder="Décrivez le problème rencontré..."
                />
              </div>

              <div className="flex justify-end">
                <button
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded mr-2"
                  onClick={() => {
                    setShowNewRequestForm(false);
                    setSelectedEquipment(null);
                    setNewRequestDescription("");
                  }}
                >
                  Annuler
                </button>
                <button
                  className={`bg-green-600 text-white px-4 py-2 rounded ${!selectedEquipment ? "opacity-50 cursor-not-allowed" : ""}`}
                  disabled={!selectedEquipment}
                  onClick={handleCreateRequest}
                >
                  Envoyer la requête
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}