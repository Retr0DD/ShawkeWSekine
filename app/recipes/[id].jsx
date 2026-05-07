import React, { useState, useEffect } from 'react';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  Pressable,
  FlatList,
  TextInput,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { useGlobalContext } from '../../context/GlobalProvider';
import {
  getRecipe,
  getRecipeLikes,
  toggleRecipeLike,
  getComments,
  createComment,
  deleteRecipe,
} from '../../lib/apiClient';
import { icons } from '../../constants';

const { width } = Dimensions.get('window');
const PHOTO_SIZE = width; // full-screen width photos

export default function RecipeDetail() {
  const { id } = useLocalSearchParams();
  const navigation = useNavigation();
  const { user } = useGlobalContext();

  const [recipe, setRecipe] = useState(null);
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);
  const [commentsList, setCommentsList] = useState([]);
  const [commentsVisible, setCommentsVisible] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [optionsVisible, setOptionsVisible] = useState(false);

  // Hide native header
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // Load recipe, likes, comments
  useEffect(() => {
    (async () => {
      try {
        const r = await getRecipe(id);
        setRecipe(r);
      } catch {
        navigation.back();
        return;
      }
      try {
        const { likes: lk, isLiked: st } = await getRecipeLikes(id);
        setLikes(lk);
        setIsLiked(st);
      } catch {}
      try {
        const cms = await getComments(id);
        setCommentsList(cms);
        setCommentsCount(cms.length);
      } catch {}
    })();
  }, [id]);

  if (!recipe) {
    return (
      <SafeAreaView style={styles.loading}>
        <Text style={styles.loadingText}>Loading…</Text>
      </SafeAreaView>
    );
  }

  const isOwner = recipe.author.id === user.id;
  const authorInitial = recipe.author.username?.[0]?.toUpperCase() || '?';

  const handleToggleLike = async () => {
    try {
      const { likes: nl, isLiked: ns } = await toggleRecipeLike(id);
      setLikes(nl);
      setIsLiked(ns);
    } catch {
      Alert.alert('Error', 'Could not update like');
    }
  };

  const openComments = () => setCommentsVisible(true);

  const sendComment = async () => {
    const txt = commentText.trim();
    if (!txt) return;
    try {
      const newC = await createComment(id, txt);
      setCommentsList(list => [...list, newC]);
      setCommentsCount(c => c + 1);
      setCommentText('');
    } catch {
      Alert.alert('Error', 'Could not post comment');
    }
  };

  const promptDelete = () => {
    Alert.alert(
      'Delete Recipe?',
      'This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRecipe(id);
              Alert.alert('Deleted', 'Your recipe has been removed.');
              navigation.replace('/home');
            } catch {
              Alert.alert('Error', 'Could not delete recipe');
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Close */}
        <TouchableOpacity
          onPress={() => navigation.back()}
          style={styles.closeBtn}
        >
          <Image source={icons.close} style={styles.closeIcon} />
        </TouchableOpacity>

        {/* Options menu for owner */}
        {isOwner && (
          <TouchableOpacity
            onPress={() => setOptionsVisible(true)}
            style={styles.menuBtn}
          >
            <Image source={icons.menu} style={styles.menuIcon} />
          </TouchableOpacity>
        )}

        {/* Author */}
        <View style={styles.authorRow}>
          {recipe.author.avatar ? (
            <Image
              source={{ uri: recipe.author.avatar }}
              style={styles.authorAvatar}
            />
          ) : (
            <View style={styles.authorInitialWrapper}>
              <Text style={styles.authorInitialText}>{authorInitial}</Text>
            </View>
          )}
          <Text style={styles.authorName}>{recipe.author.username}</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{recipe.title}</Text>

        {/* Carousel */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.carousel}
        >
          {recipe.photos.map((url, idx) => (
            <Image key={idx} source={{ uri: url }} style={styles.photo} />
          ))}
        </ScrollView>

        {/* Likes & Comments */}
        <View style={styles.actions}>
          <TouchableOpacity onPress={handleToggleLike} style={styles.actionBtn}>
            <Image
              source={isLiked ? icons.likeFull : icons.like}
              style={styles.actionIcon}
            />
            <Text style={styles.actionText}>{likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={openComments} style={styles.actionBtn}>
            <Image source={icons.comment} style={styles.actionIcon} />
            <Text style={styles.actionText}>{commentsCount}</Text>
          </TouchableOpacity>
        </View>

        {/* Description */}
        <Text style={styles.text}>{recipe.description}</Text>

        {/* Ingredients */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Ingredients</Text>
          {recipe.ingredients.map((ing, i) => (
            <Text key={i} style={styles.text}>
              • {ing.quantity} {ing.name}
            </Text>
          ))}
        </View>

        {/* Steps */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Steps</Text>
          {recipe.steps.map((step, i) => (
            <Text key={i} style={styles.text}>
              {i + 1}. {step}
            </Text>
          ))}
        </View>
      </ScrollView>

      {/* Options Modal */}
      <Modal
        visible={optionsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOptionsVisible(false)}
      >
        <Pressable
          style={styles.optionOverlay}
          onPress={() => setOptionsVisible(false)}
        >
          <Pressable style={styles.optionsMenu} onPress={e => e.stopPropagation()}>
            <Text style={styles.optionsTitle}>Options</Text>
            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => {
                setOptionsVisible(false);
                promptDelete();
              }}
            >
              <Text style={styles.optionText}>Delete</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Comments Bottom Sheet */}
      <Modal
        visible={commentsVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setCommentsVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setCommentsVisible(false)}
        >
          <Pressable
            style={styles.modalContent}
            onPress={e => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comments</Text>
              <TouchableOpacity onPress={() => setCommentsVisible(false)}>
                <Image source={icons.close} style={styles.closeIcon} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={commentsList}
              keyExtractor={item => item.id.toString()}
              style={styles.commentList}
              renderItem={({ item }) => (
                <View style={styles.commentRow}>
                  {item.avatar ? (
                    <Image source={{ uri: item.avatar }} style={styles.commentAvatar} />
                  ) : (
                    <View style={styles.commentInitialWrapper}>
                      <Text style={styles.commentInitialText}>
                        {item.username[0].toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={styles.commentBody}>
                    <Text style={styles.commentAuthor}>{item.username}</Text>
                    <Text style={styles.commentText}>{item.content}</Text>
                  </View>
                </View>
              )}
            />

            <View style={styles.commentInputRow}>
              <TextInput
                style={styles.commentInput}
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Write a comment..."
                placeholderTextColor="#888"
              />
              <TouchableOpacity onPress={sendComment} style={styles.commentSubmitBtn}>
                <Text style={styles.commentSubmitText}>Send</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#232429' },
  loading:      { flex:1, justifyContent:'center', alignItems:'center', backgroundColor:'#232429' },
  loadingText:  { color:'#fff', fontSize:32 },

  closeBtn:     { position:'absolute', top:16, left:16, zIndex:10 },
  closeIcon:    { width:24, height:24, tintColor:'#fff' },

  menuBtn:      { position:'absolute', top:20, right:20, zIndex:20 },
  menuIcon:     { width:24, height:24, tintColor:'#fff' },

  content:      { padding:16, paddingTop:15 },

  authorRow:    { flexDirection:'row', alignItems:'center', marginBottom:12 },
  authorAvatar: { width:40, height:40, borderRadius:20, marginRight:8 },
  authorInitialWrapper: {
    width:40, height:40, borderRadius:20,
    backgroundColor:'#555',
    alignItems:'center', justifyContent:'center',
    marginRight:8
  },
  authorInitialText: { color:'#fff', fontSize:18, fontWeight:'600' },
  authorName:   { color:'#fff', fontSize:24, fontWeight:'500' },

  title:        { color:'#fff', fontSize:40, fontWeight:'600', marginBottom:16 },

  carousel:     { height:PHOTO_SIZE, marginBottom:16 },
  photo:        {
    width:PHOTO_SIZE, height:PHOTO_SIZE,
    marginRight:8,
    borderRadius:8
  },

  actions:      { flexDirection:'row', alignItems:'center', marginBottom:16 },
  actionBtn:    {
    flexDirection:'row',
    alignItems:'center',
    marginRight:24,
    backgroundColor:'transparent',
    padding:4
  },
  actionIcon:   { width:24, height:24, tintColor:'#fff' },
  actionText:   { color:'#fff', marginLeft:6, fontSize:16 },

  text:           { color:'#ddd', fontSize:18, marginBottom:8 },

  section:        { marginBottom:16 },
  sectionHeader:  { color:'#fff', fontSize:28, fontWeight:'600', marginBottom:16 },

  /* Options Modal */
  optionOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsMenu: {
    width: 220,
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 16,
  },
  optionsTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  optionItem: {
    paddingVertical: 8,
  },
  optionText: {
    color: '#fff',
    fontSize: 16,
  },

  /* Comments Modal */
  modalOverlay: {
    flex:1,
    justifyContent:'flex-end',
    backgroundColor:'rgba(0,0,0,0.5)',
  },
  modalContent: {
    maxHeight:'80%',
    backgroundColor:'#232429',
    borderTopLeftRadius:16,
    borderTopRightRadius:16,
    padding:16,
  },
  modalHeader: {
    flexDirection:'row',
    justifyContent:'space-between',
    alignItems:'center',
    marginBottom:12
  },
  modalTitle: {
    color:'#fff',
    fontSize:18,
    fontWeight:'600'
  },
  commentList: {
    marginBottom:12
  },
  commentRow: {
    flexDirection:'row',
    alignItems:'flex-start',
    marginBottom:12
  },
  commentAvatar: {
    width:32, height:32, borderRadius:16,
    marginRight:8
  },
  commentInitialWrapper: {
    width:32, height:32, borderRadius:16,
    backgroundColor:'#555',
    alignItems:'center', justifyContent:'center',
    marginRight:8
  },
  commentInitialText: {
    color:'#fff', fontSize:16, fontWeight:'600'
  },
  commentBody: {
    flex:1
  },
  commentAuthor: {
    color:'#fff', fontWeight:'600'
  },
  commentText: {
    color:'#ddd'
  },
  commentInputRow: {
    flexDirection:'row',
    alignItems:'center'
  },
  commentInput: {
    flex:1,
    color:'#fff',
    borderWidth:1,
    borderColor:'#555',
    borderRadius:20,
    paddingHorizontal:12,
    height:40
  },
  commentSubmitBtn: {
    marginLeft:8,
    paddingHorizontal:12,
    paddingVertical:8,
    backgroundColor:'#8970C9',  // updated
    borderRadius:20
  },
  commentSubmitText: {
    color:'#232429',
    fontWeight:'600'
  },
});