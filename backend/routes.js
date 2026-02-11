const express = require('express');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const { z } = require('zod');

const User = require('./models/User');
const FacultyDetail = require('./models/FacultyDetail');
const Group = require('./models/Group');
const Material = require('./models/Material');
const Feedback = require('./models/Feedback');
const ContactMessage = require('./models/ContactMessage');
const {
    insertUserSchema,
    insertGroupSchema,
    insertMaterialSchema,
    insertFeedbackSchema,
    insertContactMessageSchema
} = require('./validation');

const router = express.Router();

// Passport Configuration
passport.use(new LocalStrategy(async (username, password, done) => {
    try {
        const user = await User.findOne({
            $or: [
                { username: username },
                { email: username }
            ]
        });
        if (!user) {
            return done(null, false, { message: "Invalid username" });
        }
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return done(null, false, { message: "Invalid password" });
        }
        return done(null, user);
    } catch (err) {
        return done(err);
    }
}));

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err);
    }
});

// Middleware
const requireRole = (roles) => (req, res, next) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (!roles.includes(req.user.role)) return res.status(403).send();
    next();
};

// --- Auth Routes ---
router.post('/api/auth/login', passport.authenticate('local'), (req, res) => {
    const userObj = req.user.toObject();
    const { password, ...safeUser } = userObj;
    res.json({ ...safeUser, id: userObj._id });
});

router.post('/api/auth/register', async (req, res) => {
    try {
        console.log("Register Body:", req.body);
        const input = insertUserSchema.parse(req.body);

        const existingUser = await User.findOne({ username: input.username });
        if (existingUser) {
            return res.status(400).json({ message: "Username already exists" });
        }

        const hashedPassword = await bcrypt.hash(input.password, 10);
        const user = new User({
            username: input.username,
            password: hashedPassword,
            role: input.role,
            name: input.name,
            email: input.email
        });

        await user.save();

        if (input.role === 'faculty' && input.department) {
            const facultyDetail = new FacultyDetail({
                user: user._id,
                department: input.department
            });
            await facultyDetail.save();
        }

        req.login(user, (err) => {
            if (err) throw err;
            const userObj = user.toObject();
            const { password, ...safeUser } = userObj;
            res.status(201).json({ ...safeUser, id: userObj._id });
        });
    } catch (err) {
        if (err instanceof z.ZodError) {
            console.log("Validation Error:", JSON.stringify(err.errors, null, 2));
            res.status(400).json({ message: err.errors[0].message });
        } else {
            console.error("Register Error:", err);
            res.status(500).json({ message: "Internal server error" });
        }
    }
});

router.post('/api/auth/logout', (req, res) => {
    req.logout((err) => {
        if (err) return res.status(500).json({ message: "Logout failed" });
        res.json({ message: "Logged out" });
    });
});

router.get('/api/auth/me', (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const userObj = req.user.toObject();
    const { password, ...safeUser } = userObj;
    res.json({ ...safeUser, id: userObj._id });
});

// --- Admin Routes ---
router.get('/api/admin/pending-faculty', requireRole(['admin']), async (req, res) => {
    const faculty = await FacultyDetail.find({ isApproved: false }).populate('user', '-password');
    // Transform to match frontend expectation if needed
    // Frontend expects { id, user: { ... }, department, isApproved }
    // Our schema is { _id, user: { ... }, department, isApproved }
    // We might need to map key _id to id or ensure frontend can handle _id. 
    // For MERN usually _id is standard, but if frontend expects 'id', we should map.
    // The Drizzle schema used 'id' (number). Mongoose uses '_id' (ObjectId).
    // I will map it for compatibility or update frontend. Updating frontend is better but mapping is safer for now.
    const mapped = faculty.map(f => ({
        ...f.toObject(),
        id: f._id,
        user: { ...f.user.toObject(), id: f.user._id }
    }));
    res.json(mapped);
});

router.post('/api/admin/approve-faculty/:id', requireRole(['admin']), async (req, res) => {
    try {
        const id = req.params.id;
        await FacultyDetail.findByIdAndUpdate(id, { isApproved: true });
        res.json({ message: "Approved" });
    } catch (err) {
        res.status(500).send();
    }
});

router.post('/api/admin/reject-faculty/:id', requireRole(['admin']), async (req, res) => {
    try {
        const id = req.params.id;
        await FacultyDetail.findByIdAndDelete(id);
        // Also delete user? Logic in original was just rejectFaculty(id) which deleted from faculty_details
        // If we want to fully remove, we might need to delete User too, but let's stick to original behavior (delete details).
        // Original storage.ts: db.delete(facultyDetails).where(eq(facultyDetails.id, id))
        res.json({ message: "Rejected" });
    } catch (err) {
        res.status(500).send();
    }
});

router.get('/api/admin/feedbacks', requireRole(['admin']), async (req, res) => {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks.map(f => ({ ...f.toObject(), id: f._id })));
});

router.get('/api/admin/messages', requireRole(['admin']), async (req, res) => {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages.map(m => ({ ...m.toObject(), id: m._id })));
});

// --- Faculty Routes ---
router.get('/api/faculty/groups', requireRole(['faculty']), async (req, res) => {
    // Populate materials so faculty can see what's uploaded in each group
    const groups = await Group.find({ faculty: req.user._id });
    const results = await Promise.all(groups.map(async (g) => {
        const materials = await Material.find({ group: g._id });
        return {
            ...g.toObject(),
            id: g._id,
            materials: materials.map(m => ({ ...m.toObject(), id: m._id }))
        };
    }));
    res.json(results);
});

router.post('/api/faculty/groups', requireRole(['faculty']), async (req, res) => {
    try {
        const input = insertGroupSchema.parse(req.body);
        const group = new Group({
            ...input,
            faculty: req.user._id
        });
        await group.save();
        res.status(201).json({ ...group.toObject(), id: group._id });
    } catch (err) {
        if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
        else res.status(500).send();
    }
});

router.delete('/api/faculty/groups/:id', requireRole(['faculty']), async (req, res) => {
    try {
        const id = req.params.id;
        const group = await Group.findById(id);
        if (!group || group.faculty.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Forbidden" });
        }
        await Group.findByIdAndDelete(id);
        res.status(204).send();
    } catch (err) {
        res.status(500).send();
    }
});

router.post('/api/faculty/upload', requireRole(['faculty']), async (req, res) => {
    try {
        const input = insertMaterialSchema.parse(req.body);
        // Verify group ownership
        const group = await Group.findById(input.groupId);
        if (!group || group.faculty.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Forbidden" });
        }
        const material = new Material({
            title: input.title,
            type: input.type,
            fileUrl: input.fileUrl,
            group: input.groupId
        });
        await material.save();
        res.status(201).json({ ...material.toObject(), id: material._id });
    } catch (err) {
        if (err instanceof z.ZodError) {
            console.log("Faculty Upload Validation Error:", JSON.stringify(err.errors, null, 2));
            res.status(400).json({ message: err.errors[0].message });
        } else {
            console.error("Faculty Upload Error:", err);
            res.status(500).send();
        }
    }
});

router.delete('/api/faculty/materials/:id', requireRole(['faculty']), async (req, res) => {
    try {
        const id = req.params.id;
        const material = await Material.findById(id).populate('group');
        if (!material || material.group.faculty.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Forbidden" });
        }
        await Material.findByIdAndDelete(id);
        res.status(204).send();
    } catch (err) {
        console.error("Delete Material Error:", err);
        res.status(500).send();
    }
});


// --- Student Routes ---
router.get('/api/student/options', requireRole(['student', 'faculty', 'admin']), async (req, res) => {
    try {
        const groups = await Group.find({}, 'name subject className batch department');

        // Extract unique options
        // Use Subject Name (e.g., "Physics") instead of Subject Code (e.g., "CS101")
        const subjects = [...new Set(groups.map(g => g.name))].sort();

        const classes = [...new Set(groups.map(g => g.className))].sort();
        const batches = [...new Set(groups.map(g => g.batch))].sort().reverse();

        const departments = [...new Set(groups.map(g => g.department))].filter(d => (d && d !== "ALL")).sort();
        res.json({ subjects, classes, batches, departments });
    } catch (err) {
        console.error('Options error:', err);
        res.status(500).send();
    }
});

router.get('/api/student/filter', requireRole(['student', 'faculty', 'admin']), async (req, res) => {
    try {
        // Filters: batch, department, className, subject
        // We need to find materials where group matches these filters.
        const { batch, department, className, subject } = req.query;

        // console.log('Filter request:', { batch, department, className, subject });

        let conditions = [];

        if (batch) conditions.push({ batch: batch });
        if (className) conditions.push({ className: className });
        if (subject) {
            // Use regex for case-insensitive and partial matching on Subject Name
            conditions.push({
                name: { $regex: subject, $options: 'i' }
            });
        }

        if (department) {
            // Include specific department AND "ALL" departments
            conditions.push({
                $or: [
                    { department: department },
                    { department: "ALL" }
                ]
            });
        }

        // Build final query
        const groupQuery = conditions.length > 0 ? { $and: conditions } : {};

        console.log('MongoDB query:', JSON.stringify(groupQuery, null, 2));

        // Find groups matching filters
        const groups = await Group.find(groupQuery);
        console.log(`Found ${groups.length} matching groups`);

        if (groups.length > 0) {
            console.log('Sample group:', {
                id: groups[0]._id,
                name: groups[0].name,
                subject: groups[0].subject,
                department: groups[0].department,
                className: groups[0].className,
                batch: groups[0].batch
            });
        }

        const groupIds = groups.map(g => g._id);

        // If no groups match, return empty array
        if (groupIds.length === 0) {
            console.log('No groups found matching filters, returning empty array');
            return res.json([]);
        }

        // Find materials in these groups and populate group AND its faculty
        const materials = await Material.find({ group: { $in: groupIds } })
            .populate({
                path: 'group',
                populate: { path: 'faculty' }
            });

        console.log(`Found ${materials.length} materials in matching groups`);

        // Transform result to match frontend expectation (facultyName, subject)
        const results = materials.map(m => {
            const materialObj = m.toObject();
            return {
                ...materialObj,
                id: m._id,
                subject: m.group?.name || "Unknown",
                facultyName: m.group?.faculty?.name || "Unknown",
                group: m.group ? { ...m.group.toObject(), id: m.group._id } : null
            };
        });

        console.log('=== FILTER RESPONSE ===');
        console.log(`Returning ${results.length} materials`);

        res.json(results);
    } catch (err) {
        console.error('Filter error:', err);
        res.status(500).send();
    }
});

// Debug endpoint to see all subjects in database
router.get('/api/student/debug/subjects', requireRole(['student', 'faculty', 'admin']), async (req, res) => {
    try {
        const groups = await Group.find({}).select('subject name department className');
        const subjects = [...new Set(groups.map(g => g.subject))].sort();
        res.json({
            uniqueSubjects: subjects,
            totalGroups: groups.length,
            sampleGroups: groups.slice(0, 5).map(g => ({
                name: g.name,
                subject: g.subject,
                department: g.department,
                className: g.className
            }))
        });
    } catch (err) {
        console.error('Debug error:', err);
        res.status(500).send();
    }
});

// --- Public Routes ---
router.post('/api/contact', async (req, res) => {
    try {
        const input = insertContactMessageSchema.parse(req.body);
        const msg = new ContactMessage(input);
        await msg.save();
        res.status(201).json({ ...msg.toObject(), id: msg._id });
    } catch (err) {
        if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
        else res.status(500).send();
    }
});

// --- Upload Routes (Mock) ---
router.post('/api/uploads/request-url', (req, res) => {
    const { name } = req.body;
    console.log("Mock Request-URL for:", name);
    res.json({
        uploadURL: `/api/uploads/process?name=${encodeURIComponent(name)}`,
    });
});

router.put('/api/uploads/process', (req, res) => {
    console.log("Mock Upload (PUT) received for:", req.query.name);
    // Just a mock receiver for the PUT request
    // Uppy AwsS3 plugin expects an ETag header in the response
    res.setHeader('ETag', 'mock-etag-123456');
    res.status(200).send('Uploaded');
});

router.get('/api/uploads/process', (req, res) => {
    console.log("Mock Download (GET) received for:", req.query.name);
    // Mock download: return a simple text file or redirect
    res.setHeader('Content-Type', 'text/plain');
    res.send('Mock file content for: ' + req.query.name + '. In a real app, this would be the actual PDF.');
});

router.post('/api/feedback', async (req, res) => {
    try {
        const input = insertFeedbackSchema.parse(req.body);
        const fb = new Feedback(input);
        await fb.save();
        res.status(201).json({ ...fb.toObject(), id: fb._id });
    } catch (err) {
        if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
        else res.status(500).send();
    }
});

module.exports = router;
